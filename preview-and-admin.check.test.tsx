/**
 * Verification for two fixes:
 *
 *  1. the community-layout previews (home page, gallery, creator, editor) used
 *     to render a profile without its structural CSS — a sandboxed iframe
 *     cannot see the app's stylesheet — so decorations and falling hearts were
 *     not absolutely positioned and the banner was neither clipped nor centred,
 *     which piled everything on top of the banner. The frame now gets the same
 *     `src/styles/profileFrame.css` the real pages load.
 *
 *  2. `admin:whoAmI` is asked for by the session hook on every page, so it must
 *     never throw — a stale or foreign session token used to take the whole app
 *     down with a server error.
 */
import { expect, test, mock } from "bun:test";
import fs from "node:fs/promises";

const { sampleProfileHtml } = await import("@/lib/sampleProfile");
const { buildThemeCss, defaultSettings, normalizeSettings } = await import(
  "@/convex/lib/themeCore"
);
const { PREVIEW_PAGE_WIDTH, MIN_BANNER_KEEP_PX, previewFrameMetrics } = await import(
  "@/lib/previewFrame"
);

/* ============== 1. the preview frame renders the real profile ============== */

const STRUCTURE = [
  ".ms-banner {",
  ".ms-banner-title {",
  ".ms-deco {",
  ".ms-falling-hearts {",
  ".ms-box {",
  ".ms-box-header {",
  ".ms-comment {",
  ".ms-pic img {",
  ".ms-contact {",
];

/** The rule as its own selector line, not a descendant of an editor class. */
function standalone(rule: string) {
  const escaped = rule.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^\\s*${escaped}`, "m");
}

test("the preview frame is handed the profile's own stylesheet", async () => {
  const settings = defaultSettings();
  const html = sampleProfileHtml(settings, buildThemeCss(settings));
  const frameCss = await fs.readFile("src/styles/profileFrame.css", "utf8");

  // includes the Top 8 grid: its responsive tweak stays app-side, the grid itself
  // must still lay out inside a preview
  for (const rule of [...STRUCTURE, ".ms-top8 {"]) {
    expect(frameCss).toContain(rule);
    expect(html).toContain(rule);
  }

  // the rules that stop the piling up: the banner clips and centres its title,
  // and decorations / hearts are placed by percentage instead of flowing inline
  expect(frameCss).toContain("overflow: hidden");
  expect(frameCss).toContain("position: absolute");
  expect(frameCss).toContain("align-items: center");
  expect(html).toContain("@keyframes ms-fall");
  expect(html).toContain("@keyframes ms-float");

  // the profile root is a positioning context, exactly as ProfileBoard renders it
  expect(html).toContain(
    'class="ms-profile" data-ms-part="background" style="position:relative"',
  );
  // decorations are positioned by percentage against that context
  expect(html).toContain("left:");
  expect(html).toContain("top:");

  // a preview must never inherit the viewer's global website theme
  expect(html.includes("var(--site-")).toBe(false);
  // and the frame must not pull in the app's shared widgets either
  expect(html.includes(".retro-box")).toBe(false);
});

test("profile CSS has one home, so a preview cannot drift from the page", async () => {
  const appCss = await fs.readFile("src/index.css", "utf8");
  const frameCss = await fs.readFile("src/styles/profileFrame.css", "utf8");
  const main = await fs.readFile("src/main.tsx", "utf8");

  // the moved rules are gone from the app stylesheet…
  for (const rule of STRUCTURE) {
    expect(standalone(rule).test(appCss)).toBe(false);
  }
  // …and the app loads them from the same file the frame is given
  expect(main).toContain('"./styles/profileFrame.css"');
  expect(frameCss.includes("var(--site-")).toBe(false);

  // nothing left behind that only the real page would have
  for (const rule of ["@keyframes ms-float", "@keyframes ms-fall", "@keyframes ms-spin"]) {
    expect(appCss.includes(rule)).toBe(false);
    expect(frameCss).toContain(rule);
  }
  // the mobile Top 8 tweak stays app-side only; the frame is a fixed 1000px wide
  expect(appCss).toContain(".ms-top8 {");
  expect(frameCss).toContain(".ms-top8 {");
  // the editor's drag affordances stay app-side too: a preview is not editable
  expect(appCss).toContain(".editor-preview .ms-box-draggable .ms-box-header {");
  expect(frameCss.includes(".editor-preview")).toBe(false);
});

/* ========= 1b. the picture and the music are where the board puts them ========= */

/** A settings object with a patch applied, normalised the way callers do. */
function themed(patch: Record<string, unknown>) {
  const base = defaultSettings();
  return normalizeSettings({ ...base, ...patch } as never);
}

function render(settings: ReturnType<typeof themed>) {
  return sampleProfileHtml(settings, buildThemeCss(settings));
}

/** The player is rendered once, in the column the member saved. */
test("the music player follows musicPlayer.position, exactly as the board does", () => {
  const at = (html: string, needle: string) => html.indexOf(needle);
  const player = 'class="ms-player"';
  const picture = 'class="ms-pic"';
  const rightBox = 'data-ms-part="aboutMe"';

  const top = render(themed({ musicPlayer: { ...defaultSettings().musicPlayer, position: "top" } }));
  expect(top.split(player).length - 1).toBe(1);
  // "top" is the default: under the name line, above the picture
  expect(at(top, player)).toBeLessThan(at(top, picture));

  const left = render(themed({ musicPlayer: { ...defaultSettings().musicPlayer, position: "left" } }));
  expect(left.split(player).length - 1).toBe(1);
  // "left" sits under the picture in the left column, before the right column
  expect(at(left, player)).toBeGreaterThan(at(left, picture));
  expect(at(left, player)).toBeLessThan(at(left, rightBox));

  const right = render(themed({ musicPlayer: { ...defaultSettings().musicPlayer, position: "right" } }));
  expect(right.split(player).length - 1).toBe(1);
  expect(at(right, player)).toBeGreaterThan(at(right, rightBox));

  // a hidden skin renders no player at all, and no second audio element ever
  const hidden = render(themed({ musicPlayer: { ...defaultSettings().musicPlayer, skin: "hidden" } }));
  expect(hidden.includes(player)).toBe(false);
  for (const html of [top, left, right]) expect(html.split("<audio").length - 1).toBe(1);
});

/** The preview draws the same two columns, in the member's saved order. */
test("the sample page splits its sections the way the real page does", () => {
  const at = (html: string, part: string) => html.indexOf(`data-ms-part="${part}"`);
  const base = defaultSettings();

  // music is a left-column section, aboutMe a right-column one: left renders first
  const standard = render(themed({}));
  expect(at(standard, "music")).toBeGreaterThan(-1);
  expect(at(standard, "music")).toBeLessThan(at(standard, "aboutMe"));

  // dragging a section up in the editor reorders it inside its own column
  const reordered = render(
    themed({
      layout: { ...base.layout, order: ["music", "details", "aboutMe", "interests"] },
    }),
  );
  expect(at(reordered, "music")).toBeLessThan(at(reordered, "details"));
  expect(at(reordered, "details")).toBeLessThan(at(reordered, "interests"));

  // one column keeps the picture (and a left player) above the boxes
  const single = render(
    themed({
      layout: { ...base.layout, columns: 1 },
      musicPlayer: { ...base.musicPlayer, position: "left" },
    }),
  );
  expect(at(single, "ms-pic")).toBeLessThan(at(single, "aboutMe"));
  expect(single.split('class="ms-player"').length - 1).toBe(1);

  // the layout the board renders and the layout the sample renders share their keys
  const boardKeys = ["details", "interests", "music", "movies", "tv", "books", "heroes"];
  const leftColumn = standard.slice(
    standard.indexOf('class="ms-column"'),
    standard.indexOf('data-ms-part="aboutMe"'),
  );
  for (const key of boardKeys) {
    expect(leftColumn.includes(`data-ms-part="${key}"`)).toBe(true);
  }
});

/* ============== 1c. a card crops to the identity block, not the banner ========= */

/** banner + name line + picture + player, in page pixels (see the sample layout) */
const IDENTITY_END = { banner: 120, nameLine: 44, picture: 170, player: 112 };
const identityEnd = (banner: number, picture = 170, player = 112) =>
  banner + 44 + picture + player;

const HOME_BOX = { boxWidth: 280, boxHeight: 120 }; // home page "Community layouts"
const CARD = { boxWidth: 430, boxHeight: 200 }; // /themes gallery and /me cards

function metrics(box: { boxWidth: number; boxHeight: number }, over: Record<string, unknown> = {}) {
  const base = defaultSettings();
  const settings = normalizeSettings({ ...base, ...over } as never);
  return previewFrameMetrics({
    boxWidth: box.boxWidth,
    boxHeight: box.boxHeight,
    bannerHeight: settings.banner.height,
    pictureSize: settings.profilePic.size,
    playerVisible: settings.musicPlayer.skin !== "hidden",
    pageHeight: 700,
  });
}

test("a preview keeps the picture and the player inside the box", () => {
  // the page always fills the box exactly: no gap, no stretching
  for (const box of [HOME_BOX, CARD, { boxWidth: 620, boxHeight: 520 }, { boxWidth: 240, boxHeight: 90 }]) {
    const m = metrics(box);
    expect(Math.abs(PREVIEW_PAGE_WIDTH * m.scale - box.boxWidth)).toBeLessThan(1);
    expect(m.pageHeight).toBeGreaterThanOrEqual(m.offset + m.visiblePx);
    expect(m.offset).toBeGreaterThanOrEqual(0);
  }

  // the home card used to show the banner and nothing else: now the whole
  // identity block — picture and player included — ends inside the window
  const home = metrics(HOME_BOX);
  expect(home.offset + home.visiblePx).toBeGreaterThanOrEqual(
    identityEnd(IDENTITY_END.banner) - 1,
  );
  // a wide card shows the picture, the player and the untouched banner
  const card = metrics(CARD);
  expect(card.offset).toBe(0);
  expect(card.visiblePx).toBeGreaterThan(identityEnd(IDENTITY_END.banner));

  // a very tall banner may be trimmed, but never below a recognisable strip, and
  // the identity block still fits
  const tall = metrics(HOME_BOX, { banner: { ...defaultSettings().banner, height: 400 } });
  expect(400 - tall.offset).toBeGreaterThanOrEqual(MIN_BANNER_KEEP_PX);
  expect(tall.offset + tall.visiblePx).toBeGreaterThanOrEqual(identityEnd(400) - 1);

  // a big banner with a big picture and no player still fits the same rule
  const big = metrics(HOME_BOX, {
    banner: { ...defaultSettings().banner, height: 400 },
    profilePic: { ...defaultSettings().profilePic, size: 320 },
    musicPlayer: { ...defaultSettings().musicPlayer, skin: "hidden" },
  });
  expect(400 - big.offset).toBeGreaterThanOrEqual(MIN_BANNER_KEEP_PX);
  expect(big.offset + big.visiblePx).toBeGreaterThanOrEqual(
    identityEnd(400, 320, 0) - 1,
  );

  // whatever the box and whatever the banner, a recognisable strip of banner
  // always survives the crop (a banner shorter than the strip is never cropped)
  const cases: Array<[{ boxWidth: number; boxHeight: number }, number]> = [
    [HOME_BOX, 60],
    [HOME_BOX, 120],
    [HOME_BOX, 400],
    [CARD, 60],
    [CARD, 400],
    [{ boxWidth: 300, boxHeight: 60 }, 60],
    [{ boxWidth: 900, boxHeight: 500 }, 400],
  ];
  for (const [box, bannerHeight] of cases) {
    const m = metrics(box, {
      banner: { ...defaultSettings().banner, height: bannerHeight },
    });
    const shown = bannerHeight - m.offset;
    expect(shown).toBeLessThanOrEqual(bannerHeight);
    expect(shown).toBeGreaterThanOrEqual(
      Math.min(MIN_BANNER_KEEP_PX, bannerHeight) - 0.001,
    );
  }
  // a box with room to spare leaves the banner completely alone
  expect(metrics(CARD, { banner: { ...defaultSettings().banner, height: 60 } }).offset).toBe(0);

  // with the player hidden and a normal banner there is nothing to crop at all
  expect(
    metrics(HOME_BOX, {
      musicPlayer: { ...defaultSettings().musicPlayer, skin: "hidden" },
    }).offset,
  ).toBe(0);
});

/* ===== 1d. the cards for published layouts carry the picture and the song ===== */

test("a gallery or /me card is handed the picture, the song and the columns", async () => {
  const themes = await fs.readFile("src/convex/themes.ts", "utf8");
  const preview = themes.slice(themes.indexOf("preview: {"), themes.indexOf("owner,"));
  // the card carries the normalised settings, which fill in the design tokens
  // older house layouts predate without losing their pictures or arrangement
  for (const key of ["profilePic", "musicPlayer", "layout", "design"]) {
    expect(preview).toContain(`${key}: previewSettings.${key}`);
  }

  // and they survive normalisation, so the card renders the saved arrangement
  const saved = defaultSettings();
  const card = normalizeSettings({
    ...saved,
    musicPlayer: { ...saved.musicPlayer, position: "left" },
    profilePic: { ...saved.profilePic, size: 240, rounded: true },
    layout: { ...saved.layout, columns: 1 },
  } as never);
  expect(card.musicPlayer.position).toBe("left");
  expect(card.profilePic.size).toBe(240);
  expect(card.profilePic.rounded).toBe(true);
  expect(card.layout.columns).toBe(1);
  expect(sampleProfileHtml(card, buildThemeCss(card))).toContain('class="ms-player"');
});

/* ====== 1e. a community banner stays inside its page and its card ====== */

test("a preview iframe cannot widen its card, so a banner cannot escape", async () => {
  const React = (await import("react")).default;
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { ThemeFrame } = await import("@/components/ThemeFrame");

  // the reported case: a saved layout with a large uploaded banner, shown in
  // the home page's Community layouts card
  const base = defaultSettings();
  const settings = normalizeSettings({
    ...base,
    banner: { ...base.banner, imageUrl: "https://example.test/wide-banner.jpg", height: 400 },
  } as never);
  const html = renderToStaticMarkup(
    React.createElement(ThemeFrame, {
      settings,
      css: buildThemeCss(settings),
      height: 120,
    }),
  );

  const wrapper = html.slice(0, html.indexOf(">") + 1);
  // the box takes exactly the width it is given and clips what is inside…
  expect(wrapper).toContain("width:100%");
  expect(wrapper).toContain("max-width:100%");
  expect(wrapper).toContain("min-width:0");
  expect(wrapper).toContain("box-sizing:border-box");
  expect(wrapper).toContain("overflow:hidden");
  expect(wrapper).toContain("contain:layout paint");

  // …because the 1000px page no longer sits in the layout flow: scaled by a
  // transform alone it measured as the card's content and pushed the banner
  // off the side of the homepage
  const iframe = html.slice(html.indexOf("<iframe"));
  const iframeTag = iframe.slice(0, iframe.indexOf(">") + 1);
  expect(iframeTag).toContain("position:absolute");
  expect(iframeTag).toContain("top:0");
  expect(iframeTag).toContain("left:0");
  // still a full 1000px page inside, so the crop and scale are unchanged
  expect(iframeTag).toContain(`width:${PREVIEW_PAGE_WIDTH}px`);

  // the home page's layouts column is explicitly shrinkable as well
  const home = await fs.readFile("src/pages/Home.tsx", "utf8");
  expect(home).toContain('gridTemplateColumns: "minmax(0, 1fr)"');
  expect(home).toContain("minWidth: 0");
});

test("a community banner is contained and cropped by its own page", async () => {
  const frameCss = await fs.readFile("src/styles/profileFrame.css", "utf8");

  const banner = frameCss.slice(
    frameCss.indexOf(".ms-banner {"),
    frameCss.indexOf(".ms-banner-title {"),
  );
  expect(banner).toContain("width: 100%");
  expect(banner).toContain("max-width: 100%");
  expect(banner).toContain("box-sizing: border-box");
  expect(banner).toContain("overflow: hidden");
  expect(banner).toContain("background-size: cover");
  expect(banner).toContain("background-position: center");
  expect(banner).toContain("background-repeat: no-repeat");

  // an image placed inside the banner is cropped to the strip, never stretched
  const image = frameCss.slice(frameCss.indexOf(".ms-banner img {"));
  const imageRule = image.slice(0, image.indexOf("}"));
  expect(imageRule).toContain("width: 100%");
  expect(imageRule).toContain("max-width: 100%");
  expect(imageRule).toContain("object-fit: cover");
  expect(imageRule).toContain("object-position: center");

  // the page as a whole cannot be widened by a saved layout's CSS
  expect(frameCss).toMatch(/\.ms-profile \{[^}]*max-width: 100%/);
  expect(frameCss).toMatch(/\.ms-profile \{[^}]*overflow-x: clip/);
  expect(frameCss).toMatch(/\.ms-banner-title \{[^}]*overflow-wrap: anywhere/);
  // and member-written HTML cannot spill pictures over the page either
  expect(frameCss).toMatch(/\.ms-custom-html img \{[^}]*max-width: 100%/);

  // the saved banner is still the member's own picture, painted as a cover crop
  const base = defaultSettings();
  const settings = normalizeSettings({
    ...base,
    banner: { ...base.banner, imageUrl: "https://example.test/banner.jpg", height: 320 },
  } as never);
  const css = buildThemeCss(settings);
  expect(css).toContain("background-image: url(");
  expect(css).toContain("https://example.test/banner.jpg");
  expect(css).toContain("background-size: cover; background-position: center center;");
  const generated = css.slice(css.indexOf(".ms-banner {"), css.indexOf(".ms-banner-title"));
  expect(generated).toContain("height: 320px");
  expect(generated).not.toContain("width:");

  // the member can choose where the crop sits and how far in it zooms
  const cropped = normalizeSettings({
    ...base,
    banner: {
      ...base.banner,
      imageUrl: "https://example.test/banner.jpg",
      position: "left bottom",
      scale: 160,
    },
  } as never);
  const croppedCss = buildThemeCss(cropped);
  expect(croppedCss).toContain(
    "background-size: 160%; background-position: left bottom;",
  );
  // and garbage never becomes CSS
  const unsafe = normalizeSettings({
    ...base,
    banner: { ...base.banner, position: "</style><script>", scale: 9999 },
  } as never);
  expect(unsafe.banner.position).toBe("left top");
  expect(unsafe.banner.scale).toBe(200);

  // previews are handed the same containment rules as the real page
  expect(sampleProfileHtml(settings, css)).toContain(".ms-banner img {");
});

/* ==================== 2. the admin probe cannot throw ==================== */

let mode:
  | "guest"
  | "auth-throws"
  | "invalid-id"
  | "missing-row"
  | "member"
  | "admin" = "guest";

mock.module("@convex-dev/auth/server", () => ({
  getAuthUserId: async () => {
    if (mode === "guest") return null;
    if (mode === "auth-throws") throw new Error("Invalid auth token");
    return "jd7f2m9q1s4v0x8b3n6k5w2t1r0y9p4c";
  },
}));

type Verdict = { isAdmin: boolean; email: string | null };

const { whoAmI } = await import("@/convex/admin");
const { ADMIN_EMAILS } = await import("@/convex/lib/admins");

const probe = (
  whoAmI as unknown as {
    _handler: (ctx: unknown, args: unknown) => Promise<Verdict>;
  }
)._handler;

/** A context whose user lookup behaves the way the failing one did. */
function ctxWith(get: (id: string) => Promise<unknown>) {
  return { auth: {}, db: { get } };
}

test("a broken session is 'not an admin', never a server error", async () => {
  mode = "guest";
  expect(await probe(ctxWith(async () => null), {})).toEqual({
    isAdmin: false,
    email: null,
  });

  // the auth component rejects the token
  mode = "auth-throws";
  expect(await probe(ctxWith(async () => null), {})).toEqual({
    isAdmin: false,
    email: null,
  });

  // a subject that is not a real user id: `db.get` refuses it, as Convex does
  mode = "invalid-id";
  expect(
    await probe(
      ctxWith(async (id) => {
        throw new Error(`Invalid ID "${id}"`);
      }),
      {},
    ),
  ).toEqual({ isAdmin: false, email: null });

  // the token is fine but the user row is gone
  mode = "missing-row";
  expect(await probe(ctxWith(async () => null), {})).toEqual({
    isAdmin: false,
    email: null,
  });
});

test("a real member is not an admin, and a real admin still is", async () => {
  mode = "member";
  expect(
    await probe(ctxWith(async () => ({ _id: "u1", email: "someone@example.com" })), {}),
  ).toEqual({ isAdmin: false, email: null });

  mode = "admin";
  const email = ADMIN_EMAILS[0];
  expect(await probe(ctxWith(async () => ({ _id: "u2", email })), {})).toEqual({
    isAdmin: true,
    email,
  });
  // hand-typed addresses keep working: case and padding do not matter
  expect(
    await probe(ctxWith(async () => ({ _id: "u3", email: ` ${email.toUpperCase()} ` })), {}),
  ).toEqual({ isAdmin: true, email: ` ${email.toUpperCase()} ` });
});

test("the session hook only asks once there is a session", async () => {
  const session = await fs.readFile("src/lib/session.ts", "utf8");
  expect(session).toContain('useQuery(api.admin.whoAmI, isAuthenticated ? {} : "skip")');
});
