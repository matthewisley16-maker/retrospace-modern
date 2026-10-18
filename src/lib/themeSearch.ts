import { SITE_THEMES, type SiteTheme } from "@/lib/siteThemes";

/**
 * Search metadata for the global website themes.
 *
 * The catalogue itself stays a pure design file: nothing here is stored on a
 * theme, and adding keywords cannot change how a theme renders. Every theme's
 * searchable text is its name, category, description, its real colour palette
 * (read from the tokens it actually paints with) and the curated keywords
 * below — the words people type when they want a look, not just its title.
 *
 * Everything is computed in the browser from the bundled catalogue, so typing
 * in the search box never touches the network.
 */

export type ThemeFacetId =
  | "all"
  | "dark"
  | "scene"
  | "gothic"
  | "grunge"
  | "cyber"
  | "y2k"
  | "cute"
  | "dreamy"
  | "minimal"
  | "nature"
  | "neon";

export type ThemeFacet = {
  id: ThemeFacetId;
  label: string;
  /** a short line under the label, so the filter explains itself */
  hint: string;
};

/** The browse filters, in the order they are shown. */
export const THEME_FACETS: readonly ThemeFacet[] = [
  { id: "all", label: "All Themes", hint: "the whole collection" },
  { id: "dark", label: "Dark & Edgy", hint: "black, midnight, moody" },
  { id: "scene", label: "Emo & Scene", hint: "scene, emo, pop-punk" },
  { id: "gothic", label: "Gothic", hint: "goth, lace, cathedral" },
  { id: "grunge", label: "Grunge & Punk", hint: "90s, zines, riot grrrl" },
  { id: "cyber", label: "Cyber & Digital", hint: "glitch, web, neon tech" },
  { id: "y2k", label: "Y2K & Retro", hint: "2000s, chrome, old web" },
  { id: "cute", label: "Cute & Pastel", hint: "kawaii, soft, sweet" },
  { id: "dreamy", label: "Dreamy & Ethereal", hint: "dreams, angels, fairies" },
  { id: "minimal", label: "Minimal & Modern", hint: "clean, neutral, quiet" },
  { id: "nature", label: "Nature & Cozy", hint: "forest, ocean, cafe" },
  { id: "neon", label: "Colorful & Neon", hint: "rainbow, rave, electric" },
];

/**
 * Words that put a theme in a filter even when its own category is broader.
 * A theme belongs to a facet when its metadata (keywords, name, category or
 * palette) contains one of the facet's words.
 */
const FACET_WORDS: Record<Exclude<ThemeFacetId, "all">, string[]> = {
  dark: ["dark", "edgy", "noir", "blackout", "spooky", "horror", "midnight", "black", "dramatic"],
  scene: ["scene", "emo", "screamo", "pop-punk", "myspace", "alt", "kandi", "warped tour"],
  gothic: ["goth", "gothic", "victorian", "romantic gothic", "lace", "cathedral", "moody", "darkwave"],
  grunge: ["grunge", "punk", "riot grrrl", "pop-punk", "zine", "distressed", "skate", "indie sleaze"],
  cyber: ["cyber", "glitch", "glitchcore", "digital", "web", "webcore", "hacker", "vapor", "futuristic"],
  y2k: [
    "y2k",
    "retro",
    "2000s",
    "1990s",
    "90s",
    "chrome",
    "aero",
    "frutiger",
    "old internet",
    "retro web",
    "dial-up",
    "geocities",
  ],
  cute: ["kawaii", "cute", "pastel", "coquette", "sanrio", "bubblegum", "sweet", "soft"],
  dreamy: ["dream", "dreamy", "dreamcore", "ethereal", "angel", "fairy", "celestial", "surreal"],
  minimal: ["minimal", "modern", "clean", "neutral", "editorial", "simple", "quiet", "glass"],
  nature: ["nature", "cozy", "forest", "ocean", "cafe", "autumn", "botanical", "garden", "winter", "sky"],
  neon: ["neon", "rainbow", "electric", "vivid", "rave", "colorful", "acid", "lime", "arcade", "synth"],
};

/**
 * Curated keywords per theme: sub-styles, eras, moods and the names people
 * search for that never appear in a theme's own title. Every id in the
 * catalogue must appear here (asserted by the check tests).
 */
export const THEME_KEYWORDS: Record<string, string[]> = {
  light: ["clean", "classic", "simple", "default", "bright", "daylight"],
  dark: ["retro dark", "classic dark", "black", "blackout", "night", "dark mode"],
  "classic-myspace": ["myspace", "2000s", "old internet", "social network", "web 2.0", "emo"],
  "digital-nostalgia": ["old internet", "windows", "xp", "dial-up", "2000s", "pixel", "desktop", "y2k"],
  "y2k-chrome": ["y2k", "chrome", "silver", "metallic", "futuristic", "2000s", "glossy"],
  "retro-arcade": ["arcade", "8-bit", "pixel", "gaming", "synth", "starfield", "dark scene"],
  vaporwave: ["vaporwave", "retrowave", "80s", "mallsoft", "aesthetic", "pink", "teal", "neon"],
  cyberpunk: ["cyberpunk", "cyberpunk noir", "noir", "neon", "dark", "hacker", "dystopia", "cyber goth"],
  "midnight-blue": ["blue", "night", "dark", "navy", "calm", "midnight"],
  aurora: ["aurora", "northern lights", "green", "purple", "sky", "ethereal", "glow"],
  "cyber-glass": ["glass", "glassmorphism", "frosted", "modern", "tech", "translucent", "silver"],
  "soft-pastel": ["pastel", "soft", "cute", "gentle", "pink", "lavender", "mint"],
  sakura: ["pink", "japanese", "cherry blossom", "floral", "spring", "cute", "kawaii"],
  bubblegum: ["pink", "sweet", "cheerful", "bubblegum", "2000s", "playful"],
  "cloud-white": ["white", "clean", "airy", "minimal", "light", "cloud"],
  "winter-frost": ["winter", "ice", "blue", "snow", "frost", "cold", "crystal"],
  ocean: ["ocean", "blue", "aqua", "sea", "calm", "water", "nature"],
  forest: ["forest", "green", "nature", "woods", "earthy", "moss"],
  "cozy-cafe": ["cozy", "cafe", "coffee", "brown", "warm", "autumn", "books"],
  steampunk: ["steampunk", "victorian", "brass", "industrial", "goggles", "vintage"],
  gothic: ["gothic", "goth", "victorian goth", "romantic gothic", "blood moon", "dark", "black", "lace", "cathedral"],
  halloween: ["halloween", "orange", "black", "spooky", "autumn", "pumpkin"],
  "cherry-red": ["red", "crimson", "modern", "clean", "bold", "cherry"],
  minimal: ["minimal", "modern", "clean", "neutral", "editorial", "simple", "quiet"],
  "dreamy-purple": ["purple", "violet", "dreamy", "lavender", "soft", "haze"],
  sunset: ["sunset", "orange", "pink", "warm", "dusk", "gradient"],

  scenecore: [
    "scene",
    "scenecore",
    "scene queen",
    "neon scene",
    "2000s",
    "emo",
    "kandi",
    "rave",
    "pop-punk",
    "stickers",
    "chaotic",
    "black and pink",
  ],
  "classic-scene": [
    "scene",
    "classic scene",
    "scene kid",
    "2000s",
    "myspace",
    "emo",
    "pop-punk",
    "neon",
    "colorful",
  ],
  "emo-myspace": [
    "emo",
    "classic emo",
    "emo revival",
    "screamo",
    "myspace",
    "2000s",
    "pop-punk",
    "black",
    "red",
    "alt",
  ],
  "pop-punk": ["pop-punk", "pop-punk rebel", "punk", "rebel", "2000s", "red", "black", "distressed", "warped tour"],
  "mall-goth": ["goth", "mall goth", "cyber goth", "dark", "purple", "silver", "alt", "industrial"],
  "pastel-goth": ["pastel goth", "goth", "pastel", "lavender", "pink", "cute", "dark", "creepy cute"],
  "cyber-scene": ["cyber", "scene", "neon", "glitch", "rave", "futuristic", "green", "pink"],
  webcore: ["webcore", "old internet", "dark webcore", "web 1.0", "hyperlinks", "geocities", "retro", "browser", "2000s"],
  "frutiger-aero": ["frutiger aero", "aero", "glossy", "aqua", "green", "2000s", "vista", "nature tech", "y2k"],
  "old-internet": ["old internet", "retro web", "dial-up", "browser", "90s", "2000s", "hyperlink", "geocities"],
  "y2k-pop": ["y2k", "pop", "pink", "chrome", "2000s", "bubblegum", "glossy", "britney"],
  "cyber-y2k": ["cyber", "y2k", "silver", "metallic", "neon", "futuristic", "2000s", "chrome"],
  "pixel-nostalgia": ["pixel", "8-bit", "retro computer", "gaming", "nostalgia", "90s", "arcade", "dos"],
  "digital-glitch": ["glitch", "glitchcore", "cyber", "rgb", "datamosh", "dark", "digital", "hacker"],
  "internet-angel": ["angel", "ethereal", "pearl", "pink", "dreamy", "2000s", "y2k", "delicate"],
  "indie-sleaze": ["indie sleaze", "indie", "2000s", "nightlife", "grain", "flash photography", "grunge", "club"],
  "indie-grunge": ["grunge", "90s grunge", "indie", "zine", "distressed", "olive", "editorial", "riot grrrl"],
  "dream-pop": ["dream pop", "dreamy", "haze", "lavender", "midnight", "shoegaze", "atmospheric"],
  "bedroom-pop": ["bedroom pop", "cozy", "indie", "warm", "cream", "lo-fi", "dusty"],
  darkwave: ["darkwave", "goth", "dark", "blackout", "blood moon", "burgundy", "violet", "moody", "synth", "80s"],
  synthwave: ["synthwave", "retrowave", "80s", "neon", "purple", "pink", "cyber", "outrun"],
  ravecore: ["rave", "ravecore", "neon", "lime", "pink", "techno", "club", "acid"],
  "kawaii-internet": ["kawaii", "cute", "pastel", "pink", "sanrio", "2000s", "y2k", "soft"],
  dreamcore: ["dreamcore", "dreamy", "surreal", "pastel", "weirdcore", "ethereal", "liminal"],
  fairycore: ["fairycore", "fairy", "whimsical", "sage", "lavender", "nature", "garden", "cottagecore"],
  coquette: ["coquette", "romantic", "lace", "ribbon", "pink", "ivory", "delicate", "balletcore"],
  angelcore: ["angelcore", "angel", "ethereal", "ivory", "gold", "celestial", "soft", "dreamy"],
  "rainbow-pop": ["rainbow", "colorful", "playful", "pop", "bright", "vivid"],
  "bubblegum-gloss": ["bubblegum", "y2k", "glossy", "pink", "pastel blue", "playful", "2000s"],
  "starry-night": ["starry", "night", "stars", "celestial", "midnight", "violet", "dreamy"],
};

/* ------------------------------- colours ------------------------------- */

type Hsl = { h: number; s: number; l: number };

function hexToHsl(hex: string): Hsl | null {
  let value = hex.replace("#", "").trim();
  if (value.length === 3) {
    value = value
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (value.length !== 6 || !/^[0-9a-f]{6}$/i.test(value)) return null;
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return { h, s, l };
}

/**
 * The colour words a hex value reads as. Deliberately the everyday names
 * people search with ("black", "pink", "silver"), not a paint catalogue.
 */
export function colorWords(hex: string): string[] {
  const hsl = hexToHsl(hex);
  if (!hsl) return [];
  const { h, s, l } = hsl;
  const words: string[] = [];

  // neutrals first: a near-black, a near-white or a grey is named by lightness
  if (l <= 0.16) {
    words.push("black");
  } else if (l >= 0.93 && s < 0.28) {
    words.push("white");
  } else if (s <= 0.2) {
    if (l >= 0.72) words.push("silver");
    else if (l >= 0.42) words.push("grey");
    else words.push("charcoal", "black");
  } else if (l <= 0.3) {
    words.push("black", "charcoal");
    if (s >= 0.35) words.push("dark");
  } else if (h < 15 || h >= 345) {
    words.push("red");
    if (l >= 0.7) words.push("pink");
  } else if (h < 42) {
    if (l < 0.42) words.push("brown");
    else if (l > 0.82) words.push("peach");
    else words.push("orange");
    if (s > 0.65 && l > 0.45 && l < 0.7) words.push("coral");
  } else if (h < 62) {
    if (l < 0.45) words.push("brown", "olive");
    else words.push("yellow", "gold");
  } else if (h < 160) {
    if (h < 90) words.push("lime", "green");
    else words.push("green");
    if (l < 0.35) words.push("olive");
  } else if (h < 195) {
    words.push("teal", "green");
  } else if (h < 215) {
    words.push("cyan", "aqua", "blue");
  } else if (h < 255) {
    words.push("blue");
    if (l > 0.8) words.push("sky");
  } else if (h < 285) {
    words.push("indigo", "purple", "blue");
  } else if (h < 315) {
    words.push("purple", "violet");
  } else {
    words.push("pink", "magenta");
    if (l < 0.5) words.push("purple");
  }

  if (l >= 0.76 && s >= 0.2 && s <= 0.65) words.push("pastel");
  if (s >= 0.85 && l >= 0.35 && l <= 0.72) words.push("neon");
  if (s >= 0.5 && l <= 0.28) words.push("dark");
  return words;
}

const HEX = /#[0-9a-f]{3,8}\b/gi;

/**
 * The tokens a theme's palette is read from: the big painted surfaces and the
 * accents. Body text and borders are left out on purpose — nearly every theme
 * has near-black text, and naming that would make "black" match everything.
 */
const PALETTE_KEYS = [
  "--site-page-bg",
  "--site-page-image",
  "--site-surface",
  "--site-surface-alt",
  "--site-nav-bg",
  "--site-title-bg",
  "--site-title-image",
  "--site-primary-bg",
  "--site-accent-tint",
  "--site-highlight-bg",
  "--site-footer-bg",
  "--site-shell-bg",
  "--site-link",
  "--site-tag-bg",
];

/** The colours a theme actually paints itself with, named. Deduped, ordered. */
export function themePaletteWords(theme: SiteTheme): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const key of PALETTE_KEYS) {
    const value = theme.vars[key];
    if (!value || !value.includes("#")) continue;
    for (const hex of value.match(HEX) ?? []) {
      for (const word of colorWords(hex)) {
        if (seen.has(word)) continue;
        seen.add(word);
        out.push(word);
      }
    }
  }
  return out;
}

/* -------------------------------- search -------------------------------- */

/** Words that carry no meaning on their own in a theme search. */
const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "the",
  "of",
  "with",
  "in",
  "on",
  "for",
  "to",
  "my",
  "me",
  "some",
  "something",
  "theme",
  "themes",
  "style",
  "styles",
  "aesthetic",
  "aesthetics",
  "vibe",
  "vibes",
  "look",
  "please",
  "show",
]);

/** Lowercase, strip punctuation, split on whitespace, drop filler words. */
export function normalizeSearch(query: string): string[] {
  return query
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9+]+/)
    .filter((word) => word.length > 0 && !STOP_WORDS.has(word));
}

type Indexed = {
  theme: SiteTheme;
  words: string[];
  facets: Set<ThemeFacetId>;
  palette: string[];
};

let index: Indexed[] | null = null;

function buildIndex(): Indexed[] {
  return SITE_THEMES.map((theme) => {
    const palette = themePaletteWords(theme);
    const keywords = THEME_KEYWORDS[theme.id] ?? [];
    const words = [
      ...normalizeSearch(theme.name),
      ...normalizeSearch(theme.category),
      ...normalizeSearch(theme.description),
      ...keywords.flatMap((keyword) => normalizeSearch(keyword)),
      ...palette,
      ...(theme.mode === "dark" ? ["dark", "night"] : []),
    ];
    // keep phrases whole as well: "scene queen" should match as one term
    const phrases = keywords
      .map((keyword) => normalizeSearch(keyword).join(" "))
      .filter((phrase) => phrase.includes(" "));
    const wordsAndPhrases = [...words, ...phrases];

    // Facets come from deliberate metadata only — the curated keywords, the
    // name and the category. Palette words and prose descriptions would drag
    // unrelated themes into every filter (every light theme contains "blue").
    const facetWords = new Set([
      ...normalizeSearch(theme.name),
      ...normalizeSearch(theme.category),
      ...keywords.flatMap((keyword) => normalizeSearch(keyword)),
      ...(theme.mode === "dark" ? ["dark", "night"] : []),
    ]);
    const facetPhrases = new Set(phrases);
    const facets = new Set<ThemeFacetId>(["all"]);
    for (const [id, wordsForFacet] of Object.entries(FACET_WORDS)) {
      const hit = wordsForFacet.some((word) =>
        word.includes(" ")
          ? facetPhrases.has(normalizeSearch(word).join(" "))
          : facetWords.has(word),
      );
      if (hit) facets.add(id as ThemeFacetId);
    }
    return { theme, words: wordsAndPhrases, facets, palette };
  });
}

/** Built once, on first search, from the bundled catalogue. */
export function themeIndex(): Indexed[] {
  if (!index) index = buildIndex();
  return index;
}

/** Does one query word hit one indexed word? Prefix matching gives partials. */
function wordMatches(word: string, query: string): boolean {
  if (word === query) return true;
  if (query.length < 3) return false;
  return word.startsWith(query);
}

/** Themes whose metadata matches every word of the query. */
export function themeMatchesQuery(theme: SiteTheme, query: string): boolean {
  const tokens = normalizeSearch(query);
  if (tokens.length === 0) return true;
  const entry = themeIndex().find((candidate) => candidate.theme.id === theme.id);
  if (!entry) return false;
  return tokens.every((token) => entry.words.some((word) => wordMatches(word, token)));
}

export function themeMatchesFacet(theme: SiteTheme, facet: ThemeFacetId): boolean {
  if (facet === "all") return true;
  const entry = themeIndex().find((candidate) => candidate.theme.id === theme.id);
  return entry ? entry.facets.has(facet) : false;
}

/**
 * The gallery's whole filter, in one place: a browse filter and an optional
 * search term, combined. Empty query + "all" returns the catalogue untouched.
 */
export function searchThemes(query = "", facet: ThemeFacetId = "all"): SiteTheme[] {
  const tokens = normalizeSearch(query);
  return themeIndex()
    .filter((entry) => entry.facets.has(facet))
    .filter((entry) =>
      tokens.every((token) => entry.words.some((word) => wordMatches(word, token))),
    )
    .map((entry) => entry.theme);
}

/** The palette words a theme can be found by, for badges and tests. */
export function themePalette(theme: SiteTheme): string[] {
  return (
    themeIndex().find((candidate) => candidate.theme.id === theme.id)?.palette ?? []
  );
}

/** The filters a theme belongs to, so the gallery can label its cards. */
export function themeFacets(theme: SiteTheme): ThemeFacetId[] {
  const entry = themeIndex().find((candidate) => candidate.theme.id === theme.id);
  return entry ? [...entry.facets] : ["all"];
}

export function facetLabel(id: ThemeFacetId): string {
  return THEME_FACETS.find((facet) => facet.id === id)?.label ?? "All Themes";
}
