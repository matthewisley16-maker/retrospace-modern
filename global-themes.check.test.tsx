/**
 * Temporary checks for the GLOBAL website theme system.
 *
 *  1. the catalogue: count, distinctness, complete tokens, readable contrast
 *  2. applying a theme: tokens on <html>, persistence, no-flash cache
 *  3. separation: profile styling never reads a site token
 *  4. the gallery page: previews, categories, search, apply, current indicator
 *  5. the server side: only the preference field is written, unknown ids refused
 */
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://retrospace.test/appearance",
  pretendToBeVisual: true,
});
const g = globalThis as unknown as Record<string, unknown>;
g.window = dom.window;
g.document = dom.window.document;
g.navigator = dom.window.navigator;
g.HTMLElement = dom.window.HTMLElement;
g.MouseEvent = dom.window.MouseEvent;
g.Event = dom.window.Event;
g.Node = dom.window.Node;
g.getComputedStyle = dom.window.getComputedStyle;
g.IS_REACT_ACT_ENVIRONMENT = true;

const { test, expect, mock } = await import("bun:test");
const fs = await import("node:fs/promises");
const React = (await import("react")).default;
const { createRoot } = await import("react-dom/client");
const { act } = await import("react");
const { MemoryRouter } = await import("react-router");
const { getFunctionName } = await import("convex/server");

const themes = await import("@/lib/siteThemes");
const {
  SITE_THEMES,
  SITE_THEME_CATEGORIES,
  SITE_VAR_KEYS,
  contrastRatio,
  flatten,
  getSiteTheme,
  isSiteThemeId,
} = themes;
const siteTheme = await import("@/lib/siteTheme");
const themeSearch = await import("@/lib/themeSearch");
const { THEME_FACETS, THEME_KEYWORDS, searchThemes, themePalette } = themeSearch;
const themeCore = await import("@/convex/lib/themeCore");
const { createHash } = await import("node:crypto");
const { SITE_BODY_FONT } = themes;

/**
 * Fingerprint of a theme's whole definition *and* its expanded token map —
 * every colour, gradient, texture, radius, shadow and derived token.
 *
 * `--site-font` is the one key added after these hashes were taken; it is
 * dropped here because a theme that still renders in the original body font is
 * unchanged visually (asserted separately below). The 26 entries below were the
 * entire catalogue before the Scene / Internet / Music / Dreamy collections
 * existed, so this is the guard that says they were preserved exactly.
 */
function themeFingerprint(entry: (typeof SITE_THEMES)[number]): string {
  const vars = { ...entry.vars };
  delete vars["--site-font"];
  return createHash("sha256")
    .update(JSON.stringify({ ...entry, vars }))
    .digest("hex")
    .slice(0, 16);
}

const ORIGINAL_THEMES: Record<string, string> = {
  light: "e0c684f445239ac0",
  dark: "5e9a7c262b94a3e3",
  "classic-myspace": "f0d3206f562085bd",
  "digital-nostalgia": "ad96c590d8297b76",
  "y2k-chrome": "e6d27dcf542caa93",
  "retro-arcade": "18835c8140b17d16",
  vaporwave: "04cf2aa2e96dca56",
  cyberpunk: "5ac928a448d0c4a3",
  "midnight-blue": "58b497947e629051",
  aurora: "3627cf31648977e8",
  "cyber-glass": "2d514b5a0b968c8b",
  "soft-pastel": "970c51c2ad440846",
  sakura: "5f71514aff9ba697",
  bubblegum: "0b3ca930642012f4",
  "cloud-white": "a1a80f2957d042d8",
  "winter-frost": "e9bd489d5d9764db",
  ocean: "c73a52385e187769",
  forest: "efca5ff1fa17d5b3",
  "cozy-cafe": "37781f46c92e99e1",
  steampunk: "ce8b915bd269f9e8",
  gothic: "ff1e8d5e1d5b0508",
  halloween: "fd2bc0a9dfdfa7ab",
  "cherry-red": "e58f401330641c52",
  minimal: "a727682e17dc8e18",
  "dreamy-purple": "34e7b7a3efa127b8",
  sunset: "24065ab13547833f",
};

/** The names the expansion asked for, in catalogue order. */
const REQUESTED_THEMES: Array<[string, string]> = [
  ["scenecore", "Scenecore"],
  ["classic-scene", "Classic Scene Kid"],
  ["emo-myspace", "Emo MySpace"],
  ["pop-punk", "Pop-Punk"],
  ["mall-goth", "Mall Goth"],
  ["pastel-goth", "Pastel Goth"],
  ["cyber-scene", "Cyber Scene"],
  ["webcore", "Webcore"],
  ["frutiger-aero", "Frutiger Aero"],
  ["old-internet", "Old Internet"],
  ["y2k-pop", "Y2K Pop"],
  ["cyber-y2k", "Cyber Y2K"],
  ["pixel-nostalgia", "Pixel Nostalgia"],
  ["digital-glitch", "Digital Glitch"],
  ["internet-angel", "Internet Angel"],
  ["indie-sleaze", "Indie Sleaze"],
  ["indie-grunge", "Indie Grunge"],
  ["dream-pop", "Dream Pop"],
  ["bedroom-pop", "Bedroom Pop"],
  ["darkwave", "Darkwave"],
  ["synthwave", "Synthwave"],
  ["ravecore", "Ravecore"],
  ["kawaii-internet", "Kawaii Internet"],
  ["dreamcore", "Dreamcore"],
  ["fairycore", "Fairycore"],
  ["coquette", "Coquette"],
  ["angelcore", "Angelcore"],
  ["rainbow-pop", "Rainbow Pop"],
  ["bubblegum-gloss", "Bubblegum Gloss"],
  ["starry-night", "Starry Night"],
];

/** Themes that deliberately change the body font away from the original stack. */
const FONTED_THEMES = [
  "classic-scene",
  "emo-myspace",
  "webcore",
  "old-internet",
  "pixel-nostalgia",
  "digital-glitch",
  "indie-grunge",
  "coquette",
];

/* ========================= 1. the catalogue ========================= */

test("light and dark are kept, and there are at least 20 more themes", () => {
  expect(isSiteThemeId("light")).toBe(true);
  expect(isSiteThemeId("dark")).toBe(true);
  const extras = SITE_THEMES.filter((entry) => entry.id !== "light" && entry.id !== "dark");
  expect(extras.length).toBeGreaterThanOrEqual(20);
  console.log(
    `THEMES: ${SITE_THEMES.length} total, ${extras.length} new ·`,
    SITE_THEMES.map((entry) => entry.name).join(", "),
  );

  const ids = SITE_THEMES.map((entry) => entry.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const entry of SITE_THEMES) {
    expect(entry.name.length).toBeGreaterThan(2);
    expect(entry.description.length).toBeGreaterThan(20);
    expect(SITE_THEME_CATEGORIES).toContain(entry.category);
  }
});

test("the expansion added the 30 requested themes", () => {
  for (const [id, name] of REQUESTED_THEMES) {
    const entry = SITE_THEMES.find((candidate) => candidate.id === id);
    expect(entry?.name).toBe(name);
    expect(entry?.description.length).toBeGreaterThan(20);
    // a complete look, not a recolour: every new theme paints its own page
    expect(Boolean(entry?.pageImage || entry?.texture)).toBe(true);
  }
  // the new aesthetics get their own filters in the gallery
  for (const category of ["Scene", "Internet", "Music", "Dreamy"]) {
    expect(SITE_THEME_CATEGORIES).toContain(category);
    expect(SITE_THEMES.filter((entry) => entry.category === category).length).toBeGreaterThan(4);
  }
  console.log(
    `NEW THEMES: ${REQUESTED_THEMES.length} ·`,
    [...new Set(REQUESTED_THEMES.map(([, name]) => name))].join(", "),
  );
});

test("every original theme is preserved exactly, token for token", () => {
  const drifted: string[] = [];
  for (const [id, hash] of Object.entries(ORIGINAL_THEMES)) {
    const entry = SITE_THEMES.find((candidate) => candidate.id === id);
    if (!entry || themeFingerprint(entry) !== hash) drifted.push(id);
  }
  if (drifted.length) console.log("CHANGED EXISTING THEMES:", drifted.join(", "));
  expect(drifted).toEqual([]);
  // and nothing was removed: all 26 are still here
  expect(SITE_THEMES.length).toBeGreaterThanOrEqual(Object.keys(ORIGINAL_THEMES).length);

  // the one token added later leaves every original theme looking identical: it
  // asks for the very font stack the stylesheet already rendered in
  for (const id of Object.keys(ORIGINAL_THEMES)) {
    const entry = SITE_THEMES.find((candidate) => candidate.id === id);
    expect(entry?.vars["--site-font"]).toBe(SITE_BODY_FONT);
  }
  // and a new theme really can ask for something else, so the token is wired up
  const typed = SITE_THEMES.filter((entry) => entry.vars["--site-font"] !== SITE_BODY_FONT)
    .map((entry) => entry.id)
    .sort();
  expect(typed).toEqual([...FONTED_THEMES].sort());
});

test("the themes are genuinely different from each other", () => {
  // a signature of the four most visible colours: page, surface, nav, primary
  const signatures = SITE_THEMES.map((entry) =>
    [entry.page, entry.surface, entry.nav, entry.primary].join("|"),
  );
  expect(new Set(signatures).size).toBe(SITE_THEMES.length);

  // and no theme is a one-colour repaint: each has its own bar and accent
  const bars = SITE_THEMES.map((entry) => entry.titleBar);
  expect(new Set(bars).size).toBeGreaterThanOrEqual(SITE_THEMES.length - 2);
});

test("every theme expands a complete token set", () => {
  for (const entry of SITE_THEMES) {
    for (const key of SITE_VAR_KEYS) {
      expect(typeof entry.vars[key]).toBe("string");
      expect(entry.vars[key].length).toBeGreaterThan(0);
    }
  }
  // the light and dark fallbacks in the stylesheet cover the same key set
  expect(SITE_VAR_KEYS).toContain("--site-page-bg");
  expect(SITE_VAR_KEYS).toContain("--site-page-size");
});

test("every paint layer has a matching size, so pages paint as designed", () => {
  const layers = themes.paintLayers;

  // The original themes are untouched, quirks included (Vaporwave has one
  // gradient and two tile sizes; Cyberpunk has two gradients and one size —
  // CSS repeats/ignores extra sizes, so both keep the look they always had).
  // A theme that asks for a pattern *over* its gradient must give each layer
  // its own size, or the pattern would stretch the gradient over the page.
  const layered = SITE_THEMES.filter((entry) => entry.textureOnTop);
  expect(layered.length).toBeGreaterThanOrEqual(15);
  const mismatched: string[] = [];
  for (const entry of layered) {
    const images = layers(entry.vars["--site-page-image"]);
    const sizes = layers(entry.vars["--site-page-size"]);
    if (sizes.length !== images.length) {
      mismatched.push(
        `${entry.id}: ${images.length} image layer(s), ${sizes.length} size(s)`,
      );
    }
    // the last layer is the page gradient and it must cover, not tile
    if (sizes[sizes.length - 1] !== "auto") mismatched.push(`${entry.id}: gradient is tiled`);
  }
  if (mismatched.length) console.log("MISALIGNED PAGE LAYERS:", mismatched.join("\n"));
  expect(mismatched).toEqual([]);
});

test("text stays readable in every theme", () => {
  const failures: string[] = [];
  // translucent surfaces (glass themes) are painted over the page, so the
  // backdrop a token sits on is that surface composited over the page colour
  const check = (
    id: string,
    what: string,
    ink: string,
    under: string,
    min: number,
    page: string,
  ) => {
    const backdrop = flatten(under, flatten(page, "#ffffff"));
    const ratio = contrastRatio(flatten(ink, backdrop), backdrop);
    if (ratio < min) {
      failures.push(`${id}: ${what} ${ratio.toFixed(2)} < ${min}`);
    }
  };

  for (const entry of SITE_THEMES) {
    const v = entry.vars;
    const page = v["--site-page-bg"];
    check(entry.id, "body text on a panel", v["--site-text"], v["--site-surface"], 4.5, page);
    check(entry.id, "body text on the page", v["--site-text"], page, 4.5, "#ffffff");
    check(entry.id, "nav text", v["--site-nav-text"], v["--site-nav-bg"], 4.5, page);
    check(entry.id, "panel title text", v["--site-title-text"], v["--site-title-bg"], 4.5, v["--site-surface"]);
    check(entry.id, "primary button text", v["--site-primary-text"], v["--site-primary-bg"], 4.5, page);
    check(entry.id, "button text", v["--site-btn-text"], v["--site-btn-bg"], 4.5, v["--site-surface"]);
    check(entry.id, "input text", v["--site-input-text"], v["--site-input-bg"], 4.5, v["--site-surface"]);
    check(entry.id, "table header text", v["--site-table-head-text"], v["--site-table-head-bg"], 4.5, v["--site-surface"]);
    check(entry.id, "muted text on a panel", v["--site-muted"], v["--site-surface"], 4.5, page);
    check(entry.id, "links on a panel", v["--site-link"], v["--site-surface"], 4.5, page);
    check(entry.id, "links on the page", v["--site-link"], page, 4.5, "#ffffff");
    check(entry.id, "tag text", v["--site-tag-text"], v["--site-tag-bg"], 4.5, v["--site-surface"]);
    check(entry.id, "empty-state text", v["--site-muted"], v["--site-surface"], 4.5, page);
  }

  if (failures.length) console.log("CONTRAST FAILURES:", failures.join("\n"));
  expect(failures).toEqual([]);
});

test("the stylesheet carries a matching default for every token", async () => {
  const css = await fs.readFile("src/index.css", "utf8");
  const missing = SITE_VAR_KEYS.filter((key) => !css.includes(`${key}:`));
  if (missing.length) console.log("MISSING DEFAULTS:", missing);
  expect(missing).toEqual([]);
  // and the mapping is the real one: the light theme matches the defaults
  expect(css).toContain(`--site-page-bg: ${getSiteTheme("light").vars["--site-page-bg"]};`);
});

/* ===================== 2. applying and persisting ===================== */

test("applying a theme writes tokens on <html>, and keeps them for next time", () => {
  const root = dom.window.document.documentElement;
  dom.window.localStorage.clear();

  siteTheme.applySiteTheme("cyberpunk");
  const cyber = getSiteTheme("cyberpunk");
  expect(root.dataset.siteTheme).toBe("cyberpunk");
  expect(root.style.getPropertyValue("--site-page-bg")).toBe(cyber.vars["--site-page-bg"]);
  expect(root.style.getPropertyValue("--site-primary-bg")).toBe(cyber.vars["--site-primary-bg"]);
  expect(root.classList.contains("dark")).toBe(false); // only Retro Dark uses the class
  expect(root.style.colorScheme).toBe("dark");

  // the cache the pre-paint script reads
  const cached = JSON.parse(dom.window.localStorage.getItem(siteTheme.SITE_VARS_KEY) ?? "null");
  expect(cached.id).toBe("cyberpunk");
  expect(cached.vars["--site-page-bg"]).toBe(cyber.vars["--site-page-bg"]);

  siteTheme.setSiteTheme("sakura");
  expect(dom.window.localStorage.getItem(siteTheme.SITE_THEME_KEY)).toBe("sakura");
  expect(root.dataset.siteTheme).toBe("sakura");

  siteTheme.setSiteTheme("dark");
  expect(root.classList.contains("dark")).toBe(true);
  expect(root.style.colorScheme).toBe("dark");

  siteTheme.setSiteTheme("light");
  expect(root.classList.contains("dark")).toBe(false);
  expect(root.style.colorScheme).toBe("light");

  // an unknown id can never break the site
  siteTheme.setSiteTheme("not-a-theme");
  expect(root.dataset.siteTheme).toBe("light");
  siteTheme.applySiteTheme("also-not-a-theme");
  expect(root.dataset.siteTheme).toBe("light");
});

test("the first frame is painted from the cache, before React runs", async () => {
  const html = await fs.readFile("index.html", "utf8");
  expect(html).toContain("freeretro:site-theme-vars");
  expect(html).toContain("setProperty");
  expect(html).toContain("prefers-color-scheme: dark");
  // the cache is written by every apply, which the previous check exercised
  expect(dom.window.localStorage.getItem(siteTheme.SITE_VARS_KEY)).toBeTruthy();
});

/* ======================= 3. profile separation ======================= */

test("no profile rule reads a global token", async () => {
  const css = await fs.readFile("src/index.css", "utf8");
  // every rule whose selector mentions .ms- must not use a --site- variable
  const offenders: string[] = [];
  for (const block of css.split("}")) {
    const [selector] = block.split("{");
    if (!selector || !selector.includes(".ms-")) continue;
    if (block.includes("var(--site-")) offenders.push(selector.trim().slice(0, 90));
  }
  if (offenders.length) console.log("PROFILE RULES USING TOKENS:", offenders.join(" | "));
  expect(offenders).toEqual([]);
});

test("typed themes dress the chrome's controls, never a profile's", async () => {
  const css = await fs.readFile("src/index.css", "utf8");
  // the site's form controls follow the theme's typeface...
  expect(css).toContain(
    "font-family: var(--site-font, Verdana, Geneva, Arial, sans-serif);",
  );
  // ...and a profile pins the stack its controls have always rendered in, with
  // the same selector weight a member's own CSS uses, so it can still win
  const pin = css.match(
    /\.ms-profile input,[\s\S]{0,240}?font-family: ([^;]+);/,
  );
  expect(pin?.[1]).toBe("Verdana, Geneva, Arial, sans-serif");
});

test("shared widgets inside a profile are re-owned by the profile's palette", async () => {
  const css = await fs.readFile("src/index.css", "utf8");
  // the handful of shared widgets that also render inside a member's page must
  // be pinned to profile-owned colours instead of the viewer's site theme
  const widgets = [
    ".retro-meta",
    ".retro-empty",
    ".retro-subbox",
    ".retro-btn",
    ".retro-input",
    ".retro-textarea",
    ".retro-marquee",
  ];
  const missing = widgets.filter((cls) => !css.includes(`.ms-profile ${cls}`));
  if (missing.length) console.log("NOT RE-OWNED:", missing.join(", "));
  expect(missing).toEqual([]);
  // the empty state no longer hardcodes a grey that dark themes cannot show
  expect(css).toContain(".retro-empty {");
  expect(css).toContain("var(--site-muted");
});

test("changing the website theme leaves a profile's own CSS untouched", () => {
  const settings = themeCore.normalizeSettings({
    colors: { link: "#ff00aa", text: "#221133" },
    background: { color: "#ffd1e8" },
    banner: { titleColor: "#ffffff", title: "her page" },
  });
  const asText = settings.colors.link + settings.background.color + settings.banner.title;

  const before = themeCore.buildThemeCss(settings);
  for (const id of ["cyberpunk", "gothic", "sakura", "retro-arcade", "light"]) {
    siteTheme.applySiteTheme(id);
    const after = themeCore.buildThemeCss(settings);
    expect(after).toBe(before);
  }
  // the member's saved values are what the profile keeps rendering
  expect(themeCore.buildThemeCss(settings)).toContain(asText.slice(0, 7));
  expect(themeCore.buildThemeCss(settings)).toContain("#ff00aa");
  expect(themeCore.buildThemeCss(settings)).toContain("#ffd1e8");

  // and the profile markup never references a site variable
  const profileMarkupCss = themeCore.buildThemeCss(settings);
  expect(profileMarkupCss.includes("var(--site-")).toBe(false);
});

test("the profile board markup stays free of site tokens, whichever theme is on", async () => {
  const { ProfileBoard } = await import("@/components/ProfileBoard");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const profile = {
    displayName: "Vesper Kane",
    handle: "xX_vampireheart_Xx",
    moodEmoticon: ":( ",
    headline: "~*~ mine ~*~",
    location: "Salem, MA",
    age: 19,
    gender: "female",
    bio: "This is my page and it is pink.",
    whoIdLikeToMeet: "friends",
    interests: "mix CDs",
    favoriteMusic: "MCR",
    favoriteMovies: "The Crow",
    favoriteTv: "Buffy",
    favoriteBooks: "Perks",
    heroes: "my cousin",
    songTitle: "Helena",
    songArtist: "MCR",
    profileViews: 12,
    createdAt: 1,
    lastActiveAt: 2,
    scene: "emo",
    showOnlineStatus: true,
  };

  const settings = themeCore.normalizeSettings({ background: { color: "#ffd1e8" } });
  const css = themeCore.buildThemeCss(settings);
  const render = () =>
    renderToStaticMarkup(
      React.createElement(ProfileBoard, {
        profile,
        settings,
        css,
        tracks: [],
        top8: [],
        friendsCount: 0,
      } as never),
    );

  const before = render();
  siteTheme.applySiteTheme("cyberpunk");
  const after = render();
  siteTheme.applySiteTheme("ocean");
  const latest = render();

  expect(after).toBe(before);
  expect(latest).toBe(before);
  expect(before.includes("var(--site-")).toBe(false);
  // the member's own background is still in the profile's own stylesheet
  expect(css).toContain("#ffd1e8");
});

/* ======================== 4. the gallery page ======================== */

const mutationArgs = new Map<string, unknown>();
let sessionState: { isAuthenticated: boolean; siteTheme: string | null } = {
  isAuthenticated: true,
  siteTheme: "light",
};

mock.module("convex/react", () => ({
  useQuery: () => undefined,
  useMutation: (ref: unknown) => async (args: unknown) => {
    mutationArgs.set(getFunctionName(ref as never), args);
    return null;
  },
  useAction: () => async () => null,
  useConvexAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));

mock.module("@/lib/session", () => ({
  useSession: () => ({
    isLoading: false,
    isAuthenticated: sessionState.isAuthenticated,
    profile: sessionState.isAuthenticated ? { _id: "p1", handle: "matt" } : null,
    badges: { notifications: 0, messages: 0, friendRequests: 0 },
    isAdmin: false,
    adminEmail: null,
    siteTheme: sessionState.siteTheme,
    signIn: async () => {},
    signOut: async () => {},
  }),
  useSignedInProfile: () => (sessionState.isAuthenticated ? { _id: "p1" } : null),
}));

function renderAppearance() {
  const container = dom.window.document.createElement("div");
  dom.window.document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(React.createElement(MemoryRouter, null, React.createElement(Appearance)));
  });
  return container;
}

function click(element: Element) {
  act(() => {
    element.dispatchEvent(
      new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }),
    );
  });
}

function buttonWithText(container: Element, text: string) {
  return [...container.querySelectorAll("button")].find(
    (element) => (element.textContent ?? "").trim().toLowerCase() === text.toLowerCase(),
  );
}

const Appearance = (await import("@/pages/Appearance")).default;

test("the gallery shows every theme with a visual preview and the current one marked", () => {
  dom.window.localStorage.clear();
  siteTheme.setSiteTheme("light");
  sessionState = { isAuthenticated: true, siteTheme: "light" };
  const container = renderAppearance();

  const cards = [...container.querySelectorAll(".theme-card")];
  expect(cards.length).toBe(SITE_THEMES.length);
  expect(container.textContent).toContain("Appearance & themes");
  // each card carries a real miniature: navigation, a panel, buttons, an input
  for (const card of cards) {
    expect(card.querySelectorAll(".theme-card-preview div").length).toBeGreaterThan(5);
    expect(card.textContent).toContain("Apply theme");
    expect(card.textContent).toContain("Preview");
  }
  // the applied theme is the only one marked, and it cannot be re-applied
  expect(container.querySelectorAll(".theme-card.is-current").length).toBe(1);
  expect(container.querySelectorAll(".theme-current-badge").length).toBe(1);
  expect(container.textContent).toContain("applied");
  expect(container.textContent).not.toContain("--site-");
  expect(container.textContent).not.toContain("linear-gradient");
});

function typeSearch(container: Element, value: string) {
  const input = container.querySelector("#theme-search") as HTMLInputElement;
  const setter = Object.getOwnPropertyDescriptor(
    dom.window.HTMLInputElement.prototype,
    "value",
  )?.set;
  act(() => {
    setter?.call(input, value);
    input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  });
}

function shownNames(container: Element) {
  return [...container.querySelectorAll(".theme-card-name")].map((node) => node.textContent);
}

/* ---------------------- search metadata, no UI ---------------------- */

test("every theme carries search metadata: keywords, palette and a filter", () => {
  // the keyword map is the catalogue's roster, exactly
  expect(Object.keys(THEME_KEYWORDS).sort()).toEqual(SITE_THEMES.map((t) => t.id).sort());

  for (const entry of SITE_THEMES) {
    expect(THEME_KEYWORDS[entry.id].length).toBeGreaterThanOrEqual(2);
    // colours are read from what the theme really paints
    const palette = themePalette(entry);
    expect(palette.length).toBeGreaterThanOrEqual(2);
    expect(palette.every((word) => /^[a-z]+$/.test(word))).toBe(true);
  }

  // every theme is discoverable by its own name, with no exception
  for (const entry of SITE_THEMES) {
    expect(searchThemes(entry.name).map((match) => match.id)).toContain(entry.id);
  }

  // no facet is empty or a catch-all, and every theme sits in one
  for (const facet of THEME_FACETS) {
    const hits = searchThemes("", facet.id);
    if (facet.id === "all") expect(hits.length).toBe(SITE_THEMES.length);
    else expect(hits.length).toBeGreaterThanOrEqual(4);
  }
  const filed = SITE_THEMES.filter((entry) => themeSearch.themeFacets(entry).length > 1);
  expect(filed.length).toBe(SITE_THEMES.length);
});

test("search matches names, partials, aesthetics, colours and combinations", () => {
  const ids = (query: string) => searchThemes(query).map((t) => t.id);

  // exact and partial names
  expect(ids("scenecore")).toEqual(["scenecore"]);
  expect(ids("vaporwav")).toEqual(["vaporwave"]);
  expect(ids("outrun")).toContain("synthwave");

  // aesthetics that are not in any theme's title
  expect(ids("scene queen")).toEqual(["scenecore"]);
  expect(ids("screamo")).toContain("emo-myspace");
  expect(ids("2000s emo")).toContain("emo-myspace");
  expect(ids("riot grrrl")).toContain("indie-grunge");
  expect(ids("dark webcore")).toEqual(["webcore"]);
  expect(ids("glitchcore")).toEqual(["digital-glitch"]);
  expect(ids("cyber goth")).toContain("mall-goth");
  expect(ids("victorian goth")).toContain("gothic");

  // colours, including two at once
  const pink = ids("pink");
  expect(pink).toContain("kawaii-internet");
  expect(pink).toContain("sakura");
  expect(pink).not.toContain("minimal");
  const blackPink = ids("black and pink");
  expect(blackPink).toContain("scenecore");
  expect(blackPink).toContain("emo-myspace");
  expect(blackPink).not.toContain("light");
  expect(ids("purple")).toContain("dreamy-purple");
  expect(ids("green")).toContain("forest");

  // case, extra spaces and filler words do not matter
  expect(ids("  PINK  ")).toEqual(pink);
  expect(ids("the pink theme")).toEqual(pink);
  expect(ids("and the").length).toBe(SITE_THEMES.length);
  expect(ids("zzzz")).toEqual([]);

  // a filter narrows the same query
  const darkPink = searchThemes("pink", "dark");
  expect(darkPink.length).toBeGreaterThan(0);
  expect(darkPink.length).toBeLessThan(pink.length);
  for (const entry of darkPink) {
    expect(entry.mode).toBe("dark");
    expect(pink).toContain(entry.id);
  }
});

/* ------------------------- search in the gallery ------------------------- */

test("the tab shows a working search bar and every category filter", () => {
  const container = renderAppearance();

  const input = container.querySelector("#theme-search") as HTMLInputElement;
  expect(input.getAttribute("placeholder")).toBe("Search themes, aesthetics, colors…");
  for (const facet of THEME_FACETS) {
    expect(buttonWithText(container, facet.label)).toBeTruthy();
  }

  // the search sits above the gallery, where it can actually be seen
  const markup = container.innerHTML;
  expect(markup.indexOf('id="theme-search"')).toBeGreaterThan(-1);
  expect(markup.indexOf('id="theme-search"')).toBeLessThan(markup.indexOf("theme-gallery"));
  expect(markup.indexOf("Find a theme")).toBeLessThan(markup.indexOf("theme-gallery"));

  // a category filter alone
  click(buttonWithText(container, "Colorful & Neon") as Element);
  expect(shownNames(container)).toEqual(searchThemes("", "neon").map((t) => t.name));
  expect(container.textContent).toContain(`${searchThemes("", "neon").length} of`);

  // and combined with a search term
  typeSearch(container, "pink");
  const combined = searchThemes("pink", "neon");
  expect(shownNames(container)).toEqual(combined.map((t) => t.name));
  expect(combined.length).toBeGreaterThan(0);
  expect(combined.length).toBeLessThan(searchThemes("pink").length);

  // clearing the search keeps the category, resetting shows everything
  click(container.querySelector("[aria-label='Clear search']") as Element);
  expect(shownNames(container)).toEqual(searchThemes("", "neon").map((t) => t.name));
  click(buttonWithText(container, "All Themes") as Element);
  expect(shownNames(container).length).toBe(SITE_THEMES.length);
});

test("search results update instantly, count themselves and can be applied", () => {
  dom.window.localStorage.clear();
  siteTheme.setSiteTheme("light");
  sessionState = { isAuthenticated: true, siteTheme: "light" };
  mutationArgs.clear();
  const container = renderAppearance();

  typeSearch(container, "vapor");
  expect(shownNames(container)).toEqual(["Vaporwave"]);
  expect(container.textContent).toContain("1 of");
  expect(container.textContent).toContain("1 theme matches");

  // no reload needed: applying comes straight from the filtered list
  click(buttonWithText(container.querySelector(".theme-card") as Element, "Apply theme") as Element);
  expect(dom.window.document.documentElement.dataset.siteTheme).toBe("vaporwave");
  expect(mutationArgs.get("profiles:setSiteTheme")).toEqual({ themeId: "vaporwave" });
  // the indicator follows the theme, inside the filtered results
  expect(container.querySelector(".theme-card.is-current")?.textContent).toContain("Vaporwave");

  // an empty result explains itself and offers the way back
  typeSearch(container, "zzzzzz");
  expect(container.querySelectorAll(".theme-card").length).toBe(0);
  expect(container.textContent).toContain("No themes found");
  const reset = [...container.querySelectorAll("button")].find((button) =>
    (button.textContent ?? "").includes("Show all"),
  ) as Element;
  click(reset);
  expect(container.querySelectorAll(".theme-card").length).toBe(SITE_THEMES.length);
  expect((container.querySelector("#theme-search") as HTMLInputElement).value).toBe("");
});

test("applying a theme changes the site at once and saves it to the account", () => {
  dom.window.localStorage.clear();
  siteTheme.setSiteTheme("light");
  sessionState = { isAuthenticated: true, siteTheme: "light" };
  mutationArgs.clear();
  const container = renderAppearance();

  // preview first: the big panel shows another theme without applying it
  const oceanCard = [...container.querySelectorAll(".theme-card")].find((card) =>
    card.textContent?.includes("Ocean Blue"),
  )!;
  click(buttonWithText(oceanCard, "Preview") as Element);
  expect(container.textContent).toContain("Preview: Ocean Blue");
  expect(dom.window.localStorage.getItem(siteTheme.SITE_THEME_KEY)).toBe("light");

  // now apply it
  click(buttonWithText(oceanCard, "Apply theme") as Element);
  expect(dom.window.document.documentElement.dataset.siteTheme).toBe("ocean");
  expect(
    dom.window.document.documentElement.style.getPropertyValue("--site-nav-bg"),
  ).toBe(getSiteTheme("ocean").vars["--site-nav-bg"]);
  expect(mutationArgs.get("profiles:setSiteTheme")).toEqual({ themeId: "ocean" });
  // and the card now reads as the applied one
  const applied = [...container.querySelectorAll(".theme-card.is-current")];
  expect(applied.length).toBe(1);
  expect(applied[0].textContent).toContain("Ocean Blue");
});

test("a signed-out visitor still gets their choice remembered locally", () => {
  dom.window.localStorage.clear();
  siteTheme.setSiteTheme("light");
  sessionState = { isAuthenticated: false, siteTheme: null };
  mutationArgs.clear();
  const container = renderAppearance();

  const forest = [...container.querySelectorAll(".theme-card")].find((card) =>
    card.textContent?.includes("Forest Green"),
  )!;
  click(buttonWithText(forest, "Apply theme") as Element);

  expect(dom.window.document.documentElement.dataset.siteTheme).toBe("forest");
  expect(dom.window.localStorage.getItem(siteTheme.SITE_THEME_KEY)).toBe("forest");
  // nothing is written for a guest: there is no account to write it to
  expect(mutationArgs.has("profiles:setSiteTheme")).toBe(false);
});

/* ======================== 5. the server side ========================= */

test("saving the website theme only ever writes the preference field", async () => {
  mock.module("@convex-dev/auth/server", () => ({
    getAuthUserId: async () => "u1",
  }));
  const profiles = await import("@/convex/profiles");
  const patches: { id: string; patch: Record<string, unknown> }[] = [];
  const ctx = {
    db: {
      query: () => {
        const chain = {
          withIndex: () => chain,
          order: () => chain,
          take: async () => [],
          first: async () => ({ _id: "p1", userId: "u1", handle: "matt" }),
        };
        return chain;
      },
      patch: async (id: string, patch: Record<string, unknown>) => {
        patches.push({ id, patch });
      },
      get: async () => null,
    },
  };
  const handler = (
    profiles.setSiteTheme as unknown as {
      _handler: (ctx: unknown, args: { themeId: string }) => Promise<string>;
    }
  )._handler;

  expect(await handler(ctx, { themeId: "aurora" })).toBe("aurora");
  const keys = Object.keys(patches[0].patch).sort();
  // never themeSettings, themeCss, themeId or any profile design field
  expect(keys).toEqual(["lastActiveAt", "siteTheme"]);
  expect(patches[0].patch.siteTheme).toBe("aurora");

  await expect(handler(ctx, { themeId: "made-up" })).rejects.toThrow(
    "That website theme does not exist.",
  );
});

/* ====================== 6. wired into the site ====================== */

test("the gallery is reachable from the header, settings and a route", async () => {
  const shell = await fs.readFile("src/components/Shell.tsx", "utf8");
  const settings = await fs.readFile("src/pages/Settings.tsx", "utf8");
  const main = await fs.readFile("src/main.tsx", "utf8");
  const css = await fs.readFile("src/index.css", "utf8");

  expect(shell).toContain('to="/appearance"');
  expect(shell).toContain("SiteThemeSync");
  expect(settings).toContain('to="/appearance"');
  expect(settings).toContain("chooseSiteTheme(\"light\")");
  expect(settings).toContain("chooseSiteTheme(\"dark\")");
  expect(main).toContain('path="/appearance"');
  // responsive gallery + a calm marquee under reduced motion
  expect(css).toContain(".theme-gallery {");
  expect(css).toContain("grid-template-columns: repeat(auto-fill, minmax(268px, 1fr));");
  expect(css).toContain("prefers-reduced-motion: reduce");
});

test("no theme invents its own animation or horizontal scroll", () => {
  for (const entry of SITE_THEMES) {
    const values = Object.values(entry.vars).join(" ");
    expect(values).not.toContain("animation");
    expect(values).not.toContain("100vw");
    expect(values).not.toContain("position: fixed");
  }
});
