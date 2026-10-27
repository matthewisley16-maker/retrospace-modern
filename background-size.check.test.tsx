/**
 * The background picture's size and position sliders.
 *
 * A slider is only real if three things agree: the number is saved on the
 * member's own profile settings, the generated stylesheet uses it, and the
 * published page is built from that same stylesheet. These checks walk that
 * whole path, including layouts saved before the sliders existed.
 */
import { expect, test } from "bun:test";
import fs from "node:fs/promises";

const {
  applyPresetSettings,
  buildThemeCss,
  defaultSettings,
  normalizeSettings,
  PRESETS,
} = await import("@/convex/lib/themeCore");

const PICTURE = "https://files.test/wall.png";

/** Settings as an older release stored them: no width/height/position numbers. */
function legacyBackground(position: string, extra: Record<string, unknown> = {}) {
  const base = defaultSettings();
  const background: Record<string, unknown> = {
    ...base.background,
    imageUrl: PICTURE,
    position,
    ...extra,
  };
  // the fields the sliders introduced did not exist yet
  delete background.width;
  delete background.height;
  delete background.posX;
  delete background.posY;
  return { ...base, background };
}

function withPicture(patch: Record<string, unknown>) {
  const base = defaultSettings();
  return normalizeSettings({
    ...base,
    background: {
      ...base.background,
      imageUrl: PICTURE,
      repeat: "no-repeat",
      ...patch,
    },
  } as never);
}

/** The one rule that paints the profile page's background picture. */
function pageBackgroundRule(css: string): string {
  const start = css.indexOf(".ms-profile .ms-page-bg { background-image:");
  expect(start).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf("}", start));
}

/* ========================= 1. the defaults ========================= */

test("the stock settings fill the page at 100% and sit at the top left", () => {
  const stock = defaultSettings().background;
  expect(stock.size).toBe("auto");
  expect(stock.width).toBe(100);
  expect(stock.height).toBe(100);
  expect(stock.posX).toBe(0);
  expect(stock.posY).toBe(0);

  const rule = pageBackgroundRule(buildThemeCss(withPicture({})));
  expect(rule).toContain("background-size: auto;");
  expect(rule).toContain("background-position: 0% 0%;");
});

/* ====================== 2. custom width and height ====================== */

test("custom size writes both percentages into the stylesheet", () => {
  const settings = withPicture({
    size: "custom",
    width: 140,
    height: 70,
    posX: 25,
    posY: 80,
    repeat: "no-repeat",
  });

  expect(settings.background.width).toBe(140);
  expect(settings.background.height).toBe(70);

  const rule = pageBackgroundRule(buildThemeCss(settings));
  expect(rule).toContain("background-size: 140% 70%;");
  expect(rule).toContain("background-position: 25% 80%;");
  // percentages only: a background image never joins the layout, so a picture
  // wider than the page cannot create a scrollbar or push the boxes around
  expect(rule).not.toMatch(/background-size:[^;]*\dpx/);
});

test("width and height are independent and clamped to a usable range", () => {
  const wide = withPicture({ size: "custom", width: 200, height: 100 });
  expect(pageBackgroundRule(buildThemeCss(wide))).toContain(
    "background-size: 200% 100%;",
  );

  const tall = withPicture({ size: "custom", width: 100, height: 200 });
  expect(pageBackgroundRule(buildThemeCss(tall))).toContain(
    "background-size: 100% 200%;",
  );

  const huge = withPicture({ size: "custom", width: 9999, height: -40 });
  expect(huge.background.width).toBe(300);
  expect(huge.background.height).toBe(10);
  expect(pageBackgroundRule(buildThemeCss(huge))).toContain(
    "background-size: 300% 10%;",
  );
});

test("cover and contain keep their own sizing and still honour the sliders", () => {
  for (const mode of ["cover", "contain"] as const) {
    const settings = withPicture({
      size: mode,
      width: 180,
      height: 40,
      posX: 100,
      posY: 0,
      repeat: "no-repeat",
    });
    const rule = pageBackgroundRule(buildThemeCss(settings));
    expect(rule).toContain(`background-size: ${mode};`);
    expect(rule).toContain("background-position: 100% 0%;");
  }
});

test("position sliders clamp to the page and survive garbage", () => {
  const settings = normalizeSettings({
    ...defaultSettings(),
    background: {
      ...defaultSettings().background,
      imageUrl: PICTURE,
      posX: 500,
      posY: -20,
    },
  } as never);
  expect(settings.background.posX).toBe(100);
  expect(settings.background.posY).toBe(0);
  expect(pageBackgroundRule(buildThemeCss(settings))).toContain(
    "background-position: 100% 0%;",
  );

  const bad = normalizeSettings({
    ...defaultSettings(),
    background: { ...defaultSettings().background, size: "stretch" },
  } as never);
  expect(bad.background.size).toBe("auto");
});

/* ================= 3. layouts saved before the sliders ================= */

test("an older nine-way position becomes percentages without moving the picture", () => {
  const legacy = normalizeSettings(legacyBackground("center top") as never);
  expect(legacy.background.posX).toBe(50);
  expect(legacy.background.posY).toBe(0);

  const bottomRight = normalizeSettings(legacyBackground("right bottom") as never);
  expect(bottomRight.background.posX).toBe(100);
  expect(bottomRight.background.posY).toBe(100);

  // the old label is what the CSS now paints, so a saved page looks identical
  expect(pageBackgroundRule(buildThemeCss(legacy))).toContain(
    "background-position: 50% 0%;",
  );

  // a layout that already carries the numbers keeps them, even if the old
  // label was never updated
  const base = defaultSettings();
  const explicit = normalizeSettings({
    ...base,
    background: {
      ...base.background,
      imageUrl: PICTURE,
      position: "left top",
      posX: 70,
      posY: 30,
    },
  } as never);
  expect(explicit.background.posX).toBe(70);
  expect(explicit.background.posY).toBe(30);
});

test("an older layout keeps its tiled picture and gains stock sizing", () => {
  const base = defaultSettings();
  const legacy = normalizeSettings({
    ...base,
    background: {
      color: "#101020",
      imageUrl: "https://files.test/tile.gif",
      repeat: "repeat",
      size: "auto",
      attachment: "scroll",
      position: "left top",
      overlay: 20,
    },
  } as never);

  expect(legacy.background.repeat).toBe("repeat");
  expect(legacy.background.color).toBe("#101020");
  expect(legacy.background.overlay).toBe(20);
  expect(legacy.background.width).toBe(100);
  expect(legacy.background.height).toBe(100);
  expect(legacy.background.posX).toBe(0);
  expect(legacy.background.posY).toBe(0);
});

/* ========================= 4. saving and applying ========================= */

test("the sliders persist through a settings round trip, like a refresh or another device", () => {
  const chosen = withPicture({
    size: "custom",
    width: 160,
    height: 90,
    posX: 10,
    posY: 60,
    repeat: "no-repeat",
    color: "#123456",
  });

  // what saveTheme stores, then what the next page load normalises it back to
  const stored = JSON.parse(JSON.stringify(chosen));
  const reloaded = normalizeSettings(stored);
  expect(reloaded.background).toEqual(chosen.background);

  // the editor preview and the published profile compile the same settings, so
  // their stylesheets cannot disagree
  expect(buildThemeCss(reloaded)).toBe(buildThemeCss(chosen));
  expect(buildThemeCss(reloaded)).toContain(
    "background-size: 160% 90%; background-attachment: scroll; background-position: 10% 60%;",
  );
});

test("applying a catalogue theme keeps the member's picture and the size they chose", () => {
  const mine = withPicture({
    size: "custom",
    width: 130,
    height: 220,
    posX: 80,
    posY: 15,
  });
  const preset = PRESETS[0];
  const applied = applyPresetSettings(mine, preset);

  expect(applied.background.imageUrl).toBe(PICTURE);
  expect(applied.background.size).toBe("custom");
  expect(applied.background.width).toBe(130);
  expect(applied.background.height).toBe(220);
  expect(applied.background.posX).toBe(80);
  expect(applied.background.posY).toBe(15);
  // the rest of the theme really did change
  expect(applied.design.presetId).toBe(preset.id);
});

/* ============================ 5. editor wiring ============================ */

test("the editor shows the size section, sliders and reset control", async () => {
  const source = await fs.readFile("src/pages/Editor.tsx", "utf8");

  expect(source).toContain("Background Image Size");
  // the label sits beside each slider and the slider shows a percentage
  expect(source).toMatch(/label="Width"[\s\S]{0,240}min=\{10\}[\s\S]{0,240}suffix="%"/);
  expect(source).toMatch(/label="Height"[\s\S]{0,240}min=\{10\}[\s\S]{0,240}suffix="%"/);
  expect(source).toMatch(/label="Horizontal position"[\s\S]{0,200}suffix="%"/);
  expect(source).toMatch(/label="Vertical position"[\s\S]{0,200}suffix="%"/);

  // the sliders write the draft, which is what the preview renders
  expect(source).toContain('slideBackground({ width: value, size: "custom" })');
  expect(source).toContain('slideBackground({ height: value, size: "custom" })');
  expect(source).toContain("slideBackground({ posX: value })");
  expect(source).toContain("slideBackground({ posY: value })");
  expect(source).toMatch(/setDraft\(next\)/);

  // two separate sliders, each with its own value, not one control doing both
  const widthCalls = source.match(/slideBackground\(\{ width:/g) ?? [];
  const heightCalls = source.match(/slideBackground\(\{ height:/g) ?? [];
  expect(widthCalls).toHaveLength(1);
  expect(heightCalls).toHaveLength(1);

  expect(source).toContain("Reset to Default");
  expect(source).toContain("resetBackgroundSizing");
  expect(source).toMatch(/size: stock\.size/);
  expect(source).toMatch(/width: stock\.width/);
  expect(source).toMatch(/posX: stock\.posX/);

  // the preview is compiled from the draft (plus the live code editor, or an
  // imported design being previewed), so every slider tick repaints it
  expect(source).toContain("buildThemeCss(previewSettings, previewSettings.advancedCss)");
  expect(source).toMatch(/previewSettings = useMemo[\s\S]{0,180}\.\.\.draft/);
  expect(source).toMatch(/<ProfileBoard[\s\S]{0,600}css=\{css\}/);
});

test("the published profile is built from the same saved settings", async () => {
  const profilePage = await fs.readFile("src/pages/Profile.tsx", "utf8");
  expect(profilePage).toMatch(
    /const savedSettings = normalizeSettings\(\s*profile\.themeSettings/,
  );
  expect(profilePage).toContain("buildThemeCss(settings, settings.advancedCss)");
});
