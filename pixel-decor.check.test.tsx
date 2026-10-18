/**
 * Decorations are pixel art now, not emoji glyphs.
 *
 * These checks cover the whole promise:
 *  - every sprite is a self-contained, crisp, multi-tone drawing
 *  - every decoration in the built-in catalogue and the site's own layouts
 *    resolves to one of them (so nothing renders as a font emoji any more)
 *  - the published profile and the sandboxed preview both draw the sprite
 *  - the editor offers the sprites, and the picker and profile keep them crisp
 */
import { expect, test } from "bun:test";
import fs from "node:fs/promises";

const React = (await import("react")).default;
const { renderToStaticMarkup } = await import("react-dom/server");
const { ProfileBoard } = await import("@/components/ProfileBoard");
const { sampleProfileHtml } = await import("@/lib/sampleProfile");
const { PIXEL_DECORATIONS, pixelDecorFor } = await import("@/lib/pixelDecor");
const { PRESETS, defaultSettings, normalizeSettings, buildThemeCss } = await import(
  "@/convex/lib/themeCore"
);
const { HOUSE_THEMES } = await import("@/convex/lib/houseThemes");

const lum = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.11;
};

/** Pulls the pixels back out of the data URI the renderer uses. */
function decode(src: string) {
  const svg = decodeURIComponent(src.replace(/^data:image\/svg\+xml,/, ""));
  const width = Number(/width="(\d+)"/.exec(svg)?.[1]);
  const height = Number(/height="(\d+)"/.exec(svg)?.[1]);
  const fills = new Map<string, number>();
  for (const match of svg.matchAll(/fill="(#[0-9a-f]{6})"/g)) {
    fills.set(match[1], (fills.get(match[1]) ?? 0) + 1);
  }
  return { svg, width, height, fills };
}

/* ===================== 1. the sprites themselves ===================== */

test("every decoration is a crisp multi-tone pixel sprite, not a glyph", () => {
  expect(PIXEL_DECORATIONS.length).toBeGreaterThanOrEqual(20);
  const ids = PIXEL_DECORATIONS.map((decor) => decor.id);
  expect(new Set(ids).size).toBe(ids.length);

  for (const decor of PIXEL_DECORATIONS) {
    // the id is what gets stored, and theme settings cap a decoration value:
    // a longer token would be truncated on its way through the database
    expect(decor.id.length).toBeLessThanOrEqual(8);
    expect(/^[a-z-]+$/.test(decor.id)).toBe(true);
    expect(decor.label.length).toBeGreaterThan(3);

    expect(decor.src.startsWith("data:image/svg+xml,")).toBe(true);
    const { svg, width, height, fills } = decode(decor.src);
    // the art is a grid of flat squares: no gradients, no text, no strokes
    expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg.includes("<text")).toBe(false);
    expect(svg.includes("<path")).toBe(false);
    expect(width).toBe(16);
    expect(height).toBe(16);
    // a sprite with fewer tones is a silhouette; these all have shading
    expect(fills.size).toBeGreaterThanOrEqual(3);

    // the range of tones has to be wide enough to read as depth
    const tones = [...fills.entries()].sort((a, b) => lum(a[0]) - lum(b[0]));
    const dark = lum(tones[0][0]);
    const bright = lum(tones[tones.length - 1][0]);
    expect(dark).toBeLessThan(130);
    // a deliberately dark sprite (the bat, the invader) tops out lower than a
    // pastel one, so the bar is the range rather than an absolute brightness
    expect(bright).toBeGreaterThan(140);
    expect(bright - dark).toBeGreaterThan(80);

    // and the sprite actually uses its shadow side: a two-tone silhouette
    // would leave the whole lower half of the range unused
    const midpoint = (dark + bright) / 2;
    const shaded = tones
      .filter(([color]) => lum(color) < midpoint)
      .reduce((total, [, count]) => total + count, 0);
    expect(shaded).toBeGreaterThan(12);
  }
});

test("a sprite id resolves, and anything else falls back to nothing", () => {
  for (const decor of PIXEL_DECORATIONS) {
    expect(pixelDecorFor(decor.id)?.id).toBe(decor.id);
  }
  expect(pixelDecorFor("not-a-sprite")).toBeNull();
  expect(pixelDecorFor("https://example.com/heart.gif")).toBeNull();
  expect(pixelDecorFor("😀")).toBeNull();
});

/* ============ 2. every built-in decoration is now pixel art ============ */

test("every decoration in the catalogue and the house layouts resolves to a sprite", () => {
  const used = new Set<string>();
  for (const preset of PRESETS) {
    for (const decoration of preset.patch.decorations ?? []) {
      if (decoration.kind === "emoji") used.add(decoration.value);
    }
  }
  for (const theme of HOUSE_THEMES) {
    for (const decoration of theme.decorations ?? []) {
      if (decoration.kind === "emoji") used.add(decoration.value);
    }
  }
  expect(used.size).toBeGreaterThan(10);
  expect([...used].filter((value) => !pixelDecorFor(value))).toEqual([]);
});

/* =============== 3. the page and the preview draw the art =============== */

const DECO = {
  id: "mine",
  kind: "emoji" as const,
  value: "heart",
  x: 82,
  y: 12,
  size: 32,
  rotate: 0,
  opacity: 1,
  animation: "float" as const,
};

function board(decorations: unknown[]) {
  const settings = normalizeSettings({ ...defaultSettings(), decorations } as never);
  return renderToStaticMarkup(
    React.createElement(ProfileBoard, {
      profile: {
        displayName: "Vesper Kane",
        handle: "vesper",
        moodEmoticon: ":)",
        headline: "mine",
        bio: "",
        songTitle: "",
        songArtist: "",
        profileViews: 1,
        createdAt: 1,
        lastActiveAt: 2,
        scene: "emo",
      },
      settings,
      css: buildThemeCss(settings),
      tracks: [],
      top8: [],
      friendsCount: 0,
    } as never),
  );
}

test("a profile draws the sprite, and an emoji saved long ago draws it too", () => {
  const art = pixelDecorFor("heart")!;

  const pixel = board([DECO]);
  expect(pixel).toContain('class="ms-deco ms-deco-pixel');
  expect(pixel).toContain(art.src);
  expect(pixel).toContain(`width:${DECO.size}px`);
  expect(pixel).toContain(`height:${DECO.size}px`);

  // a layout saved before the shelf existed carries the glyph; it must come out
  // as the same drawing rather than as a font emoji
  const legacy = board([{ ...DECO, value: "💖" }]);
  expect(legacy).toContain(art.src);
  expect(legacy).toContain("pixel heart");
});

test("the sandboxed preview draws the same sprite as the page", () => {
  const settings = normalizeSettings({
    ...defaultSettings(),
    decorations: [{ ...DECO, value: "🖤" }],
  } as never);
  const html = sampleProfileHtml(settings, buildThemeCss(settings));

  expect(html).toContain('class="ms-deco ms-deco-pixel"');
  expect(html).toContain(pixelDecorFor("🖤")!.src);
  // the glyph is no longer rendered as page text (it survives only in the
  // settings blob the frame keeps for the editor)
  expect(html).not.toContain(">🖤<");
});

/* ============== 4. the editor offers them, and they stay crisp ============== */

test("the editor shelf is the pixel set, and crisp scaling is wired up", async () => {
  const editor = await fs.readFile("src/pages/Editor.tsx", "utf8");
  expect(editor).toContain("PIXEL_DECORATIONS.map");
  expect(editor).toContain("value: decor.id");
  // the old emoji shelf is gone
  for (const glyph of ["🖤", "🧷", "☠️"]) expect(editor).not.toContain(glyph);

  const picker = await fs.readFile("src/index.css", "utf8");
  expect(picker).toContain(".editor-deco-pick img");
  expect(picker).toContain("image-rendering: pixelated");

  // the profile frame stylesheet travels into the preview iframes, so the
  // nearest-neighbour rule has to live there rather than in the app sheet
  const frame = await fs.readFile("src/styles/profileFrame.css", "utf8");
  expect(frame).toContain(".ms-deco-pixel {");
  expect(frame).toContain("image-rendering: pixelated");
});
