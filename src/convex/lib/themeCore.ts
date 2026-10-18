import { Infer, v } from "convex/values";

/* ------------------------------------------------------------------ */
/*  Validators                                                         */
/* ------------------------------------------------------------------ */

const decorationValidator = v.object({
  id: v.string(),
  kind: v.union(v.literal("emoji"), v.literal("image")),
  value: v.string(),
  x: v.number(),
  y: v.number(),
  size: v.number(),
  rotate: v.number(),
  opacity: v.number(),
  animation: v.union(
    v.literal("none"),
    v.literal("float"),
    v.literal("spin"),
    v.literal("sparkle"),
  ),
});

export const themeSettingsValidator = v.object({
  version: v.number(),
  background: v.object({
    color: v.string(),
    imageUrl: v.string(),
    repeat: v.union(
      v.literal("repeat"),
      v.literal("repeat-x"),
      v.literal("repeat-y"),
      v.literal("no-repeat"),
    ),
    size: v.union(v.literal("auto"), v.literal("cover"), v.literal("contain")),
    attachment: v.union(v.literal("scroll"), v.literal("fixed")),
    position: v.string(),
    overlay: v.number(),
  }),
  colors: v.object({
    text: v.string(),
    heading: v.string(),
    link: v.string(),
    linkHover: v.string(),
    muted: v.string(),
    boxBg: v.string(),
    boxBorder: v.string(),
    headerText: v.string(),
    headerFrom: v.string(),
    headerTo: v.string(),
  }),
  fonts: v.object({
    body: v.string(),
    heading: v.string(),
    size: v.number(),
  }),
  boxes: v.object({
    radius: v.number(),
    borderWidth: v.number(),
    borderStyle: v.union(
      v.literal("solid"),
      v.literal("dashed"),
      v.literal("dotted"),
      v.literal("double"),
    ),
    shadow: v.boolean(),
  }),
  banner: v.object({
    imageUrl: v.string(),
    height: v.number(),
    title: v.string(),
    titleColor: v.string(),
    titleFont: v.string(),
    align: v.union(v.literal("left"), v.literal("center"), v.literal("right")),
  }),
  profilePic: v.object({
    position: v.union(v.literal("left"), v.literal("right"), v.literal("center")),
    rounded: v.boolean(),
    border: v.string(),
    size: v.number(),
  }),
  layout: v.object({
    columns: v.union(v.literal(1), v.literal(2)),
    order: v.array(v.string()),
    showContactBox: v.boolean(),
    showMoodEmoticon: v.boolean(),
  }),
  musicPlayer: v.object({
    skin: v.union(
      v.literal("classic"),
      v.literal("neon"),
      v.literal("goth"),
      v.literal("pixel"),
      v.literal("glitter"),
      v.literal("hidden"),
    ),
    position: v.union(v.literal("top"), v.literal("left"), v.literal("right")),
    label: v.string(),
    /** false keeps the cover and song info but hides every transport control */
    controls: v.boolean(),
  }),
  decorations: v.array(decorationValidator),
  effects: v.object({
    glitterText: v.boolean(),
    sparkleTrail: v.boolean(),
    fallingHearts: v.boolean(),
    glowBorders: v.boolean(),
    marqueeMood: v.boolean(),
  }),
  advancedCss: v.string(),
  customHtml: v.string(),
});

export type ThemeSettings = Infer<typeof themeSettingsValidator>;
export type Decoration = Infer<typeof decorationValidator>;

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

export const SECTION_KEYS = [
  "aboutMe",
  "whoIdLikeToMeet",
  "details",
  "interests",
  "music",
  "movies",
  "tv",
  "books",
  "heroes",
  "top8",
  "friends",
  "comments",
  "testimonials",
  "blog",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  aboutMe: "About me",
  whoIdLikeToMeet: "Who I'd like to meet",
  details: "Details",
  interests: "General interests",
  music: "Music",
  movies: "Movies",
  tv: "Television",
  books: "Books",
  heroes: "Heroes",
  top8: "Top 8 friends",
  friends: "Friends",
  comments: "Comments",
  testimonials: "Testimonials",
  blog: "Blog",
};

export const FONT_CHOICES = [
  "Verdana, Geneva, sans-serif",
  "Arial, Helvetica, sans-serif",
  "Tahoma, Verdana, sans-serif",
  "Times New Roman, Times, serif",
  "Georgia, 'Times New Roman', serif",
  "Courier New, Courier, monospace",
  "'Comic Sans MS', 'Comic Sans', cursive",
  "Impact, Charcoal, sans-serif",
  "Trebuchet MS, Helvetica, sans-serif",
  "'Lucida Console', Monaco, monospace",
  "Palatino, 'Palatino Linotype', serif",
  "'Brush Script MT', cursive",
];

export const MUSIC_SKINS = [
  "classic",
  "neon",
  "goth",
  "pixel",
  "glitter",
  "hidden",
] as const;

/* ------------------------------------------------------------------ */
/*  Defaults                                                           */
/* ------------------------------------------------------------------ */

export function defaultSettings(): ThemeSettings {
  return {
    version: 1,
    background: {
      color: "#e5e5e5",
      imageUrl: "",
      repeat: "repeat",
      size: "auto",
      attachment: "scroll",
      position: "left top",
      overlay: 0,
    },
    colors: {
      text: "#000000",
      heading: "#003366",
      link: "#003399",
      linkHover: "#cc0000",
      muted: "#666666",
      boxBg: "#ffffff",
      boxBorder: "#6699cc",
      headerText: "#ffffff",
      headerFrom: "#003366",
      headerTo: "#003366",
    },
    fonts: {
      body: "Verdana, Geneva, sans-serif",
      heading: "Verdana, Geneva, sans-serif",
      size: 11,
    },
    boxes: {
      radius: 0,
      borderWidth: 1,
      borderStyle: "solid",
      shadow: false,
    },
    banner: {
      imageUrl: "",
      height: 120,
      title: "",
      titleColor: "#ffffff",
      titleFont: "Impact, Charcoal, sans-serif",
      align: "center",
    },
    profilePic: {
      position: "left",
      rounded: false,
      border: "#003366",
      size: 170,
    },
    layout: {
      columns: 2,
      order: [...SECTION_KEYS],
      showContactBox: true,
      showMoodEmoticon: true,
    },
    musicPlayer: {
      skin: "classic",
      position: "top",
      label: "My profile song",
      controls: true,
    },
    decorations: [],
    effects: {
      glitterText: false,
      sparkleTrail: false,
      fallingHearts: false,
      glowBorders: false,
      marqueeMood: false,
    },
    advancedCss: "",
    customHtml: "",
  };
}

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Array<unknown>
    ? T[K]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};

export function mergeSettings(
  base: ThemeSettings,
  patch: DeepPartial<ThemeSettings>,
): ThemeSettings {
  const out: ThemeSettings = JSON.parse(JSON.stringify(base));
  for (const key of Object.keys(patch) as (keyof ThemeSettings)[]) {
    const value = patch[key];
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      (out as unknown as Record<string, unknown>)[key] = value;
    } else if (value && typeof value === "object") {
      (out as unknown as Record<string, unknown>)[key] = {
        ...(out[key] as object),
        ...(value as object),
      };
    } else {
      (out as unknown as Record<string, unknown>)[key] = value;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/*  Presets (work with no AI and no network)                           */
/* ------------------------------------------------------------------ */

export const THEME_CATEGORIES = [
  "classic",
  "emo",
  "scene",
  "goth",
  "punk",
  "indie",
  "grunge",
  "y2k",
  "cyber",
  "anime",
  "glitter",
  "pink",
  "pastel",
  "dark",
  "romantic",
  "music",
  "gaming",
  "kawaii",
  "vintage",
] as const;

export type ThemeCategory = (typeof THEME_CATEGORIES)[number];

export type Preset = {
  id: string;
  name: string;
  category: ThemeCategory;
  description: string;
  tags: string[];
  keywords: string[];
  patch: DeepPartial<ThemeSettings>;
};

const dots = (dot: string, bg: string) =>
  `radial-gradient(${dot} 1px, transparent 1px), radial-gradient(${dot} 1px, ${bg} 1px)`;

export const PRESETS: Preset[] = [
  {
    id: "classic-blue",
    name: "Classic RetroSpace Blue",
    category: "classic",
    description:
      "The default 2006 look: steel blue header bars, white boxes, Verdana everywhere.",
    tags: ["classic", "blue", "default"],
    keywords: ["classic", "default", "normal", "blue", "original", "2006"],
    patch: {},
  },
  {
    id: "emo-2006",
    name: "2006 Emo Heartbreak",
    category: "emo",
    description:
      "Black and dark red layout with a tiled scratch texture and a broken-hearts banner.",
    tags: ["emo", "black", "red", "2006"],
    keywords: ["emo", "black and red", "heartbreak", "dark red", "my chemical"],
    patch: {
      background: {
        color: "#0b0b0b",
        imageUrl:
          "repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0 2px, transparent 2px 8px)",
        repeat: "repeat",
        overlay: 20,
      },
      colors: {
        text: "#e8e8e8",
        heading: "#ffffff",
        link: "#ff3355",
        linkHover: "#ff8899",
        muted: "#9a9a9a",
        boxBg: "rgba(20,20,20,0.92)",
        boxBorder: "#3a0d12",
        headerText: "#ffffff",
        headerFrom: "#6b0f1a",
        headerTo: "#1a0508",
      },
      fonts: {
        body: "'Trebuchet MS', Helvetica, sans-serif",
        heading: "'Trebuchet MS', Helvetica, sans-serif",
        size: 11,
      },
      boxes: { radius: 0, borderWidth: 1, borderStyle: "solid", shadow: true },
      banner: {
        title: "x_x broken hearts club x_x",
        titleFont: "'Comic Sans MS', 'Comic Sans', cursive",
      },
      effects: { glitterText: false, fallingHearts: true, glowBorders: true },
    },
  },
  {
    id: "scene-neon",
    name: "Neon Scene Kid",
    category: "scene",
    description:
      "Hot pink and electric green with checkerboard tiles and star sparkles.",
    tags: ["scene", "neon", "green", "pink"],
    keywords: ["scene", "neon", "green", "stars", "rave", "glow"],
    patch: {
      background: {
        color: "#12002b",
        imageUrl:
          "repeating-conic-gradient(rgba(255,255,255,0.05) 0% 25%, transparent 0% 50%)",
        repeat: "repeat",
        size: "auto",
        overlay: 15,
      },
      colors: {
        text: "#f6f0ff",
        heading: "#39ff14",
        link: "#ff2fd0",
        linkHover: "#00e5ff",
        muted: "#b39ddb",
        boxBg: "rgba(32,0,58,0.85)",
        boxBorder: "#39ff14",
        headerText: "#12002b",
        headerFrom: "#39ff14",
        headerTo: "#00e5ff",
      },
      fonts: {
        body: "'Trebuchet MS', Helvetica, sans-serif",
        heading: "Impact, Charcoal, sans-serif",
        size: 11,
      },
      boxes: { radius: 0, borderWidth: 2, borderStyle: "dashed", shadow: true },
      banner: { title: "☆ sCeNe KiD ☆", titleColor: "#39ff14", height: 130 },
      musicPlayer: { skin: "neon" },
      effects: {
        glitterText: true,
        sparkleTrail: true,
        fallingHearts: false,
        glowBorders: true,
        marqueeMood: true,
      },
    },
  },
  {
    id: "goth-vampire",
    name: "Gothic Vampire",
    category: "goth",
    description: "Velvet black with blood red headers and a serif, cathedral mood.",
    tags: ["goth", "vampire", "black", "red", "lace"],
    keywords: ["goth", "gothic", "vampire", "lace", "spooky", "bat"],
    patch: {
      background: {
        color: "#07070a",
        imageUrl: dots("#1b1b22", "#07070a"),
        overlay: 10,
      },
      colors: {
        text: "#d8d4cf",
        heading: "#c9a227",
        link: "#a4123f",
        linkHover: "#e0457b",
        muted: "#7c7570",
        boxBg: "rgba(12,12,16,0.94)",
        boxBorder: "#2a0a12",
        headerText: "#f2e6d0",
        headerFrom: "#4b0a18",
        headerTo: "#120306",
      },
      fonts: {
        body: "Georgia, 'Times New Roman', serif",
        heading: "Palatino, 'Palatino Linotype', serif",
        size: 11,
      },
      boxes: { radius: 0, borderWidth: 1, borderStyle: "double", shadow: true },
      banner: {
        title: "† Children of the Night †",
        titleFont: "Palatino, 'Palatino Linotype', serif",
      },
      effects: { glowBorders: true, fallingHearts: false },
      decorations: [
        {
          id: "goth-bat",
          kind: "emoji",
          value: "🦇",
          x: 6,
          y: 18,
          size: 26,
          rotate: -12,
          opacity: 0.8,
          animation: "float",
        },
      ],
    },
  },
  {
    id: "pink-glitter",
    name: "Pink Glitter Butterfly",
    category: "glitter",
    description: "Bubblegum pink tiled glitter with butterflies and sparkle text.",
    tags: ["glitter", "pink", "butterfly", "cute"],
    keywords: [
      "glitter",
      "pink",
      "butterfly",
      "butterflies",
      "sparkle",
      "princess",
    ],
    patch: {
      background: {
        color: "#ffd9ec",
        imageUrl: dots("rgba(255,255,255,0.75)", "rgba(255,105,180,0.35)"),
        repeat: "repeat",
        overlay: 0,
      },
      colors: {
        text: "#5a1b3d",
        heading: "#d6006e",
        link: "#b3005c",
        linkHover: "#ff2fa0",
        muted: "#a56b8c",
        boxBg: "rgba(255,255,255,0.92)",
        boxBorder: "#ff8dc7",
        headerText: "#ffffff",
        headerFrom: "#ff5fb0",
        headerTo: "#ffb3dc",
      },
      fonts: {
        body: "'Comic Sans MS', 'Comic Sans', cursive",
        heading: "'Brush Script MT', cursive",
        size: 12,
      },
      boxes: { radius: 0, borderWidth: 2, borderStyle: "dotted", shadow: true },
      banner: {
        title: "✿ princess of glitter ✿",
        titleColor: "#ffffff",
        height: 130,
      },
      musicPlayer: { skin: "glitter" },
      effects: { glitterText: true, sparkleTrail: true, glowBorders: true },
      decorations: [
        {
          id: "pink-butterfly",
          kind: "emoji",
          value: "🦋",
          x: 84,
          y: 12,
          size: 30,
          rotate: 10,
          opacity: 0.95,
          animation: "float",
        },
        {
          id: "pink-star",
          kind: "emoji",
          value: "✨",
          x: 8,
          y: 62,
          size: 22,
          rotate: 0,
          opacity: 0.9,
          animation: "sparkle",
        },
      ],
    },
  },
  {
    id: "y2k-cyber",
    name: "Y2K Cyber Chrome",
    category: "y2k",
    description: "Metallic grid lines, terminal green text and chrome gradients.",
    tags: ["y2k", "cyber", "chrome", "grid"],
    keywords: ["y2k", "cyber", "chrome", "matrix", "hacker", "terminal"],
    patch: {
      background: {
        color: "#04070d",
        imageUrl:
          "linear-gradient(rgba(0,255,200,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,200,0.08) 1px, transparent 1px)",
        repeat: "repeat",
        size: "auto",
        overlay: 0,
      },
      colors: {
        text: "#c8fff2",
        heading: "#00ffd0",
        link: "#00c2ff",
        linkHover: "#84ffe0",
        muted: "#4f8f86",
        boxBg: "rgba(6,18,24,0.9)",
        boxBorder: "#00c2a8",
        headerText: "#031014",
        headerFrom: "#00ffd0",
        headerTo: "#0091ff",
      },
      fonts: {
        body: "'Lucida Console', Monaco, monospace",
        heading: "'Lucida Console', Monaco, monospace",
        size: 11,
      },
      boxes: { radius: 0, borderWidth: 1, borderStyle: "solid", shadow: true },
      banner: { title: "// SYSTEM ONLINE //", titleColor: "#00ffd0" },
      effects: { glowBorders: true },
    },
  },
  {
    id: "anime-fanpage",
    name: "Vintage Anime Fan Page",
    category: "anime",
    description: "Sky gradients, sakura pink accents and a framed fan-page feel.",
    tags: ["anime", "sakura", "fanpage", "pastel"],
    keywords: ["anime", "sakura", "manga", "japan", "otaku", "fanpage"],
    patch: {
      background: {
        color: "#eaf4ff",
        imageUrl:
          "linear-gradient(rgba(255,255,255,0.5) 50%, transparent 50%), linear-gradient(90deg, rgba(255,255,255,0.5) 50%, transparent 50%)",
        repeat: "repeat",
        size: "auto",
        overlay: 0,
      },
      colors: {
        text: "#2b2b3c",
        heading: "#c2185b",
        link: "#1565c0",
        linkHover: "#d81b60",
        muted: "#6b7280",
        boxBg: "rgba(255,255,255,0.94)",
        boxBorder: "#f8bbd0",
        headerText: "#ffffff",
        headerFrom: "#42a5f5",
        headerTo: "#f06292",
      },
      fonts: {
        body: "Tahoma, Verdana, sans-serif",
        heading: "'Comic Sans MS', 'Comic Sans', cursive",
        size: 11,
      },
      banner: { title: "〜 my anime shrine 〜", titleColor: "#ffffff" },
      effects: { glitterText: false },
      decorations: [
        {
          id: "anime-sparkle",
          kind: "emoji",
          value: "🌸",
          x: 88,
          y: 60,
          size: 26,
          rotate: -8,
          opacity: 0.9,
          animation: "float",
        },
      ],
    },
  },
  {
    id: "grunge-scrapbook",
    name: "Grunge Scrapbook",
    category: "grunge",
    description: "Kraft paper texture, eyeliner-dark borders and typewriter type.",
    tags: ["grunge", "scrapbook", "paper", "vintage"],
    keywords: ["grunge", "scrapbook", "paper", "zine", "collage", "typewriter"],
    patch: {
      background: {
        color: "#d8cbb0",
        imageUrl:
          "repeating-linear-gradient(0deg, rgba(0,0,0,0.045) 0 1px, transparent 1px 4px)",
        overlay: 0,
      },
      colors: {
        text: "#2f2a22",
        heading: "#7a2e12",
        link: "#8b4513",
        linkHover: "#b5651d",
        muted: "#6b6153",
        boxBg: "rgba(255,252,244,0.93)",
        boxBorder: "#8c7a5b",
        headerText: "#fff8ec",
        headerFrom: "#8c5a2b",
        headerTo: "#5c3a1a",
      },
      fonts: {
        body: "'Courier New', Courier, monospace",
        heading: "'Courier New', Courier, monospace",
        size: 12,
      },
      boxes: { radius: 0, borderWidth: 1, borderStyle: "dashed", shadow: true },
      effects: {},
      decorations: [
        {
          id: "tape",
          kind: "emoji",
          value: "📎",
          x: 4,
          y: 6,
          size: 20,
          rotate: -20,
          opacity: 0.9,
          animation: "none",
        },
      ],
    },
  },
  {
    id: "kawaii-pastel",
    name: "Pastel Kawaii",
    category: "kawaii",
    description: "Mint and lavender pastels, rounded candy boxes and tiny hearts.",
    tags: ["kawaii", "pastel", "cute", "hearts"],
    keywords: ["kawaii", "pastel", "cute", "soft", "hearts", "mint", "lavender"],
    patch: {
      background: {
        color: "#f3ecff",
        imageUrl: dots("rgba(255,255,255,0.9)", "rgba(167,139,250,0.25)"),
      },
      colors: {
        text: "#4a3b63",
        heading: "#7c3aed",
        link: "#db2777",
        linkHover: "#9333ea",
        muted: "#8b7fa5",
        boxBg: "rgba(255,255,255,0.95)",
        boxBorder: "#c4b5fd",
        headerText: "#ffffff",
        headerFrom: "#a78bfa",
        headerTo: "#6ee7d7",
      },
      fonts: {
        body: "'Comic Sans MS', 'Comic Sans', cursive",
        heading: "'Comic Sans MS', 'Comic Sans', cursive",
        size: 11,
      },
      boxes: { radius: 12, borderWidth: 2, borderStyle: "solid", shadow: true },
      banner: { title: "♡ kawaii corner ♡", titleColor: "#ffffff" },
      effects: { fallingHearts: true },
    },
  },
  {
    id: "retro-gaming",
    name: "Retro Gaming Arcade",
    category: "gaming",
    description: "Black arcade cabinet with pixel borders and CRT green.",
    tags: ["gaming", "pixel", "arcade", "retro"],
    keywords: ["gaming", "arcade", "pixel", "nintendo", "sega", "8-bit", "game"],
    patch: {
      background: {
        color: "#0a0a12",
        imageUrl:
          "repeating-linear-gradient(0deg, rgba(0,0,0,0.55) 0 2px, transparent 2px 5px)",
        overlay: 0,
      },
      colors: {
        text: "#e6ffe6",
        heading: "#ffcc00",
        link: "#66ff66",
        linkHover: "#ffffff",
        muted: "#8fa88f",
        boxBg: "rgba(10,20,10,0.92)",
        boxBorder: "#33ff33",
        headerText: "#0a0a12",
        headerFrom: "#ffcc00",
        headerTo: "#ff8800",
      },
      fonts: {
        body: "'Courier New', Courier, monospace",
        heading: "Impact, Charcoal, sans-serif",
        size: 12,
      },
      boxes: { radius: 0, borderWidth: 3, borderStyle: "solid", shadow: true },
      musicPlayer: { skin: "pixel" },
      effects: { glowBorders: true },
    },
  },
  {
    id: "dark-romantic",
    name: "Dark Romantic",
    category: "romantic",
    description: "Burgundy velvet, gold script headings and candlelight glow.",
    tags: ["romantic", "dark", "gold", "velvet"],
    keywords: ["romantic", "dark romantic", "poetry", "velvet", "gold", "love"],
    patch: {
      background: { color: "#150a0d", imageUrl: dots("#2a1218", "#150a0d") },
      colors: {
        text: "#f0e2e4",
        heading: "#d4af37",
        link: "#e8a0b0",
        linkHover: "#d4af37",
        muted: "#a98a92",
        boxBg: "rgba(28,12,16,0.9)",
        boxBorder: "#5c2530",
        headerText: "#f7ecd0",
        headerFrom: "#6d1f2e",
        headerTo: "#2a0b12",
      },
      fonts: {
        body: "Palatino, 'Palatino Linotype', serif",
        heading: "'Brush Script MT', cursive",
        size: 11,
      },
      boxes: { radius: 0, borderWidth: 1, borderStyle: "double", shadow: true },
      banner: { title: "— a quiet kind of devotion —", titleColor: "#d4af37" },
      effects: { fallingHearts: true, glowBorders: true },
    },
  },
  {
    id: "indie-zine",
    name: "Indie Music Zine",
    category: "music",
    description: "High-contrast black and cream zine layout with cassette accents.",
    tags: ["music", "indie", "zine", "cassette"],
    keywords: ["indie", "music", "band", "zine", "cassette", "vinyl", "gig"],
    patch: {
      background: { color: "#f2efe6", imageUrl: "", overlay: 0 },
      colors: {
        text: "#111111",
        heading: "#111111",
        link: "#0b5d3b",
        linkHover: "#c2185b",
        muted: "#5f5b52",
        boxBg: "#ffffff",
        boxBorder: "#111111",
        headerText: "#ffffff",
        headerFrom: "#111111",
        headerTo: "#3a3a3a",
      },
      fonts: {
        body: "'Courier New', Courier, monospace",
        heading: "Impact, Charcoal, sans-serif",
        size: 11,
      },
      boxes: { radius: 0, borderWidth: 2, borderStyle: "solid", shadow: false },
      banner: {
        title: "ISSUE No. 8 — DEMO TAPES",
        titleFont: "Impact, Charcoal, sans-serif",
      },
      effects: {},
    },
  },
];

/* ------------------------------------------------------------------ */
/*  Keyword matcher (offline smart presets — no AI involved)           */
/* ------------------------------------------------------------------ */

const COLOR_WORDS: Record<string, string> = {
  black: "#0a0a0a",
  white: "#ffffff",
  red: "#cc0000",
  crimson: "#a4123f",
  pink: "#ff69b4",
  hotpink: "#ff2fa0",
  purple: "#7c3aed",
  violet: "#8b5cf6",
  blue: "#1565c0",
  navy: "#0b2545",
  teal: "#0d9488",
  green: "#1a7f37",
  lime: "#b8ff2f",
  neon: "#b8ff2f",
  yellow: "#ffcc00",
  gold: "#d4af37",
  orange: "#f97316",
  brown: "#8c5a2b",
  grey: "#808080",
  gray: "#808080",
  silver: "#c0c0c0",
  burgundy: "#6d1f2e",
  lavender: "#c4b5fd",
  mint: "#6ee7d7",
  cream: "#fff4d6",
};

export function matchPresets(prompt: string): { preset: Preset; score: number }[] {
  const text = prompt.toLowerCase();
  return PRESETS.map((preset) => {
    let score = 0;
    for (const keyword of preset.keywords) {
      if (text.includes(keyword)) score += keyword.includes(" ") ? 3 : 2;
    }
    if (text.includes(preset.name.toLowerCase())) score += 4;
    if (text.includes(preset.category)) score += 2;
    return { preset, score };
  })
    .sort((a, b) => b.score - a.score)
    .filter((entry) => entry.score > 0);
}

/**
 * Turns a plain-language description into theme settings using keyword
 * matching and colour extraction only. Deterministic by design: this is the
 * offline fallback, not the AI assistant.
 */
export function settingsFromDescription(
  prompt: string,
  base = defaultSettings(),
): { settings: ThemeSettings; usedPreset: string | null } {
  const text = prompt.toLowerCase();
  const ranked = matchPresets(prompt);
  const best = ranked[0];
  let settings = best ? mergeSettings(base, best.preset.patch) : base;

  const mentioned = Object.keys(COLOR_WORDS).filter((word) =>
    new RegExp(`\\b${word}\\b`).test(text),
  );
  const wantsDark = /\b(dark|darker|gothic|night|moody)\b/.test(text);
  if (mentioned.length > 0) {
    const primary = COLOR_WORDS[mentioned[0]];
    const secondary = mentioned[1] ? COLOR_WORDS[mentioned[1]] : undefined;
    settings = mergeSettings(settings, {
      colors: {
        heading: primary,
        headerFrom: secondary ?? primary,
        headerTo: wantsDark ? "#111111" : settings.colors.headerTo,
        boxBorder: primary,
      },
    });
  } else if (wantsDark) {
    settings = mergeSettings(settings, {
      background: { color: "#0d0d0f" },
      colors: {
        text: "#e9e9ef",
        boxBg: "rgba(22,22,26,0.92)",
        boxBorder: "#333338",
        headerFrom: "#17171b",
        headerTo: "#000000",
        headerText: "#ffffff",
      },
    });
  }

  if (/\b(tile|tiled|repeating|pattern)\b/.test(text)) {
    settings = mergeSettings(settings, {
      background: { repeat: "repeat", size: "auto" },
    });
  }
  if (/\b(glitter|sparkle|sparkles|shimmer)\b/.test(text)) {
    settings = mergeSettings(settings, { effects: { glitterText: true } });
  }
  if (/butterfl|heart|sparkle|star/.test(text)) {
    const emoji = /butterfl/.test(text)
      ? "🦋"
      : /heart/.test(text)
        ? "💖"
        : "✨";
    settings = mergeSettings(settings, {
      decorations: [
        ...settings.decorations,
        {
          id: `auto-${settings.decorations.length}`,
          kind: "emoji" as const,
          value: emoji,
          x: 86,
          y: 14,
          size: 28,
          rotate: 8,
          opacity: 0.95,
          animation: "float" as const,
        },
      ],
    });
  }
  if (/\b(bigger|larger|taller) (banner|header)\b/.test(text)) {
    settings = mergeSettings(settings, {
      banner: { height: Math.min(320, settings.banner.height + 60) },
    });
  }
  if (/music player (to the )?left/.test(text)) {
    settings = mergeSettings(settings, { musicPlayer: { position: "left" } });
  }
  if (/music player (to the )?right/.test(text)) {
    settings = mergeSettings(settings, { musicPlayer: { position: "right" } });
  }

  return { settings, usedPreset: best ? best.preset.name : null };
}

/* ------------------------------------------------------------------ */
/*  Value safety helpers                                               */
/* ------------------------------------------------------------------ */

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGBA =
  /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*(0|1|0?\.\d+)\s*)?\)$/i;
const GRADIENT =
  /^((repeating-)?(linear|radial|conic)-gradient\([a-z0-9\s,.%#()+\-/]*\)\s*,?\s*)+$/i;

export function safeColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (HEX.test(trimmed) || RGBA.test(trimmed)) return trimmed;
  if (/^[a-z]{3,20}$/i.test(trimmed)) return trimmed;
  return fallback;
}

/**
 * Accepts an https image URL or a CSS gradient. Everything else
 * (javascript:, data:, http:, protocol-relative) is dropped.
 */
export function safeBackgroundValue(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 600);
  if (!trimmed) return "";
  if (GRADIENT.test(trimmed)) return trimmed;
  return safeImageUrl(trimmed);
}

/**
 * Turns a stored background value into something `background-image` accepts.
 * A picture must be wrapped in `url("…")` — a bare https:// string is not a
 * valid CSS image, so the browser silently drops the declaration and the
 * uploaded banner/background never paints. Gradients are already valid.
 */
export function toCssImage(value: string): string {
  if (!value) return "";
  if (GRADIENT.test(value)) return value;
  if (/^url\(/i.test(value)) return value;
  return `url("${value}")`;
}

/**
 * A page link we are willing to store for credit: https, a real host, capped
 * length. Unlike `safeImageUrl` this does NOT have to look like a picture,
 * because credit links point at the page the picture came from (a Pinterest
 * pin, a Commons file page, a Creative Commons licence deed).
 */
export function safeLinkUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 600);
  if (!trimmed) return "";
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return "";
  }
  if (url.protocol !== "https:") return "";
  if (!url.hostname || url.hostname === "localhost") return "";
  return url.toString();
}

export function safeImageUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 600);
  if (!trimmed) return "";
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return "";
  }
  if (url.protocol !== "https:") return "";
  if (!url.hostname || url.hostname === "localhost") return "";
  // files uploaded through this app live on Convex storage
  if (
    /\.convex\.(cloud|site)$/.test(url.hostname) &&
    url.pathname.startsWith("/api/storage/")
  ) {
    return url.toString();
  }
  if (
    !/\.(png|jpe?g|gif|webp|avif|svg|bmp)(\?.*)?$/i.test(
      url.pathname + url.search,
    )
  ) {
    if (!/(images|img|cdn|photo|media|static|thumb|upload)/i.test(url.hostname)) {
      return "";
    }
  }
  return url.toString();
}

/* ------------------------------------------------------------------ */
/*  CSS generation (safe by construction)                              */
/* ------------------------------------------------------------------ */

function px(value: unknown, min: number, max: number, fallback: number) {
  const n =
    typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return `${Math.min(max, Math.max(min, Math.round(n)))}px`;
}

function safePosition(value: unknown): string {
  const allowed = [
    "left top",
    "center top",
    "right top",
    "left center",
    "center center",
    "right center",
    "left bottom",
    "center bottom",
    "right bottom",
  ];
  return allowed.includes(String(value)) ? String(value) : "left top";
}

export function buildCss(settings: ThemeSettings): string {
  const s = settings;
  const bg = safeBackgroundValue(s.background.imageUrl);
  const banner = safeBackgroundValue(s.banner.imageUrl);
  const body = FONT_CHOICES.includes(s.fonts.body) ? s.fonts.body : FONT_CHOICES[0];
  const heading = FONT_CHOICES.includes(s.fonts.heading)
    ? s.fonts.heading
    : FONT_CHOICES[0];
  const titleFont = FONT_CHOICES.includes(s.banner.titleFont)
    ? s.banner.titleFont
    : "Impact, Charcoal, sans-serif";

  const lines: string[] = [];
  lines.push(
    `.ms-profile { background-color: ${safeColor(s.background.color, "#e5e5e5")}; }`,
  );
  if (bg) {
    lines.push(
      `.ms-profile .ms-page-bg { background-image: ${toCssImage(bg)}; background-repeat: ${s.background.repeat}; background-size: ${s.background.size}; background-attachment: ${s.background.attachment}; background-position: ${safePosition(s.background.position)}; }`,
    );
  }
  lines.push(
    `.ms-profile .ms-page-bg { position: relative; }`,
    `.ms-profile .ms-profile-body { position: relative; z-index: 1; font-family: ${body}; font-size: ${px(s.fonts.size, 9, 18, 11)}; color: ${safeColor(s.colors.text, "#000")}; }`,
  );
  if (s.background.overlay > 0) {
    lines.push(
      `.ms-profile .ms-page-bg::before { content: ""; position: absolute; inset: 0; background: rgba(0,0,0,${(
        Math.round(s.background.overlay) / 100
      ).toFixed(2)}); pointer-events: none; z-index: 0; }`,
    );
  }
  lines.push(
    `.ms-profile .ms-profile-body a { color: ${safeColor(s.colors.link, "#003399")}; }`,
  );
  lines.push(
    `.ms-profile .ms-profile-body a:hover { color: ${safeColor(s.colors.linkHover, "#cc0000")}; }`,
  );
  lines.push(
    `.ms-profile .ms-muted { color: ${safeColor(s.colors.muted, "#666")}; }`,
  );
  lines.push(
    `.ms-profile .ms-box { background: ${safeColor(s.colors.boxBg, "#fff")}; border: ${px(s.boxes.borderWidth, 0, 8, 1)} ${s.boxes.borderStyle} ${safeColor(s.colors.boxBorder, "#6699cc")}; border-radius: ${px(s.boxes.radius, 0, 40, 0)}; ${
      s.boxes.shadow ? "box-shadow: 3px 3px 0 rgba(0,0,0,0.18);" : ""
    } }`,
  );
  lines.push(
    `.ms-profile .ms-box-header { background: linear-gradient(180deg, ${safeColor(s.colors.headerFrom, "#003366")} 0%, ${safeColor(s.colors.headerTo, "#4a7fb5")} 100%); color: ${safeColor(s.colors.headerText, "#fff")}; border-radius: ${px(s.boxes.radius, 0, 40, 0)} ${px(s.boxes.radius, 0, 40, 0)} 0 0; }`,
  );
  lines.push(
    `.ms-profile .ms-heading { font-family: ${heading}; color: ${safeColor(s.colors.heading, "#003366")}; }`,
  );
  lines.push(
    `.ms-profile .ms-banner { height: ${px(s.banner.height, 40, 400, 120)}; ${
      banner
        ? "background-image: " +
          toCssImage(banner) +
          "; background-size: cover; background-position: center;"
        : ""
    } }`,
  );
  lines.push(
    `.ms-profile .ms-banner-title { color: ${safeColor(s.banner.titleColor, "#fff")}; font-family: ${titleFont}; text-align: ${s.banner.align}; }`,
  );
  lines.push(
    `.ms-profile .ms-pic img { width: ${px(s.profilePic.size, 80, 320, 170)}; border: 3px solid ${safeColor(s.profilePic.border, "#003366")}; ${s.profilePic.rounded ? "border-radius: 50%;" : ""} }`,
  );

  const skinColors: Record<string, { bg: string; fg: string; border: string }> = {
    classic: { bg: "#4a7fb5", fg: "#ffffff", border: "#003366" },
    neon: { bg: "#39ff14", fg: "#12002b", border: "#ff2fd0" },
    goth: { bg: "#1a0508", fg: "#d8d4cf", border: "#6b0f1a" },
    pixel: { bg: "#ffcc00", fg: "#0a0a12", border: "#33ff33" },
    glitter: { bg: "#ff8dc7", fg: "#5a1b3d", border: "#ffffff" },
    hidden: { bg: "#cccccc", fg: "#333333", border: "#999999" },
  };
  const palette = skinColors[s.musicPlayer.skin] ?? skinColors.classic;
  lines.push(
    `.ms-profile .ms-player { background: ${palette.bg}; color: ${palette.fg}; border: 2px solid ${palette.border}; }`,
  );
  lines.push(
    `.ms-profile .ms-player a, .ms-profile .ms-player button { color: ${palette.fg}; }`,
  );

  if (s.effects.glitterText) {
    lines.push(
      `.ms-profile .ms-glitter { text-shadow: 0 0 3px #fff, 0 0 6px #ff66cc, 1px 1px 0 #ffcc00; }`,
    );
  }
  if (s.effects.glowBorders) {
    lines.push(
      `.ms-profile .ms-box { box-shadow: 0 0 6px rgba(255,255,255,0.55), 0 0 14px rgba(0,0,0,0.35); }`,
    );
  }

  return lines.join("\n");
}

/* ------------------------------------------------------------------ */
/*  Custom CSS sanitizer + scoper                                      */
/* ------------------------------------------------------------------ */

const ALLOWED_PROPERTIES = new Set([
  "background",
  "background-color",
  "background-image",
  "background-repeat",
  "background-size",
  "background-position",
  "background-attachment",
  "background-blend-mode",
  "color",
  "font",
  "font-family",
  "font-size",
  "font-style",
  "font-weight",
  "font-variant",
  "letter-spacing",
  "line-height",
  "text-align",
  "text-decoration",
  "text-shadow",
  "text-transform",
  "text-indent",
  "border",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-color",
  "border-width",
  "border-style",
  "border-radius",
  "border-collapse",
  "outline",
  "box-shadow",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "width",
  "height",
  "min-width",
  "max-width",
  "min-height",
  "max-height",
  "display",
  "float",
  "clear",
  "overflow",
  "overflow-x",
  "overflow-y",
  "opacity",
  "cursor",
  "list-style",
  "list-style-type",
  "vertical-align",
  "white-space",
  "word-spacing",
  "text-overflow",
  "column-count",
  "column-gap",
  "gap",
  "transform",
  "transition",
  "filter",
  "mix-blend-mode",
  "visibility",
]);

const FORBIDDEN_VALUE =
  /(expression\s*\(|javascript:|vbscript:|behavior\s*:|binding\s*:|-moz-binding|@import|<\/?\s*(script|style|iframe|object|embed|link|meta)|\\|&#)/i;

function safeDeclarationValue(property: string, value: string): string | null {
  const v = value.trim();
  if (!v || v.length > 260) return null;
  if (FORBIDDEN_VALUE.test(v)) return null;
  if (/url\s*\(/i.test(v)) {
    const matches = [...v.matchAll(/url\s*\(\s*['"]?([^'")]+)['"]?\s*\)/gi)];
    if (matches.length === 0) return null;
    for (const match of matches) {
      if (!safeImageUrl(match[1])) return null;
    }
  }
  if (property === "position") return null;
  if (/position\s*:\s*(fixed|sticky)/i.test(`${property}:${v}`)) return null;
  return v;
}

/**
 * Sanitizes author CSS (property whitelist + value checks) and prefixes every
 * selector with the profile scope so a theme can never escape `.ms-profile`.
 */
export function sanitizeScopedCss(input: string, scope = ".ms-profile"): string {
  if (!input) return "";
  const source = input.replace(/\/\*[\s\S]*?\*\//g, "").slice(0, 20000);
  const withoutAtRules = source
    .replace(/@[^{}]*\{[^{}]*\}/g, "")
    .replace(/@[^;{}]*;/g, "");

  const out: string[] = [];
  const blocks = withoutAtRules.matchAll(/([^{}]+)\{([^{}]*)\}/g);
  let rules = 0;
  for (const block of blocks) {
    if (rules >= 300) break;
    const rawSelector = block[1].trim();
    const rawBody = block[2];
    if (!rawSelector || rawSelector.length > 400) continue;
    if (FORBIDDEN_VALUE.test(rawSelector)) continue;
    if (!/^[a-zA-Z0-9\s.#_:>[\]="'~+*(),-]+$/.test(rawSelector)) continue;

    const declarations: string[] = [];
    for (const piece of rawBody.split(";")) {
      const index = piece.indexOf(":");
      if (index < 0) continue;
      const property = piece.slice(0, index).trim().toLowerCase();
      if (!ALLOWED_PROPERTIES.has(property)) continue;
      const value = safeDeclarationValue(property, piece.slice(index + 1));
      if (!value) continue;
      declarations.push(`${property}: ${value}`);
    }
    if (declarations.length === 0) continue;

    const scoped = rawSelector
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        if (part.startsWith("&")) return `${scope}${part.slice(1)}`;
        if (
          part === scope ||
          part.startsWith(`${scope} `) ||
          part.startsWith(`${scope}.`) ||
          part.startsWith(`${scope}:`) ||
          part.startsWith(`${scope}#`) ||
          part.startsWith(`${scope}[`)
        ) {
          return part;
        }
        return `${scope} ${part}`;
      })
      .join(", ");
    if (!scoped) continue;
    out.push(`${scoped} { ${declarations.join("; ")} }`);
    rules += 1;
  }
  return out.join("\n");
}

/* ------------------------------------------------------------------ */
/*  Member-written HTML (rendered only after being scrubbed)           */
/* ------------------------------------------------------------------ */

const HTML_ALLOWED_TAGS = new Set([
  "a", "b", "big", "blockquote", "br", "center", "cite", "code", "dd", "del",
  "div", "dl", "dt", "em", "font", "h1", "h2", "h3", "h4", "h5", "h6", "hr",
  "i", "img", "ins", "kbd", "li", "marquee", "ol", "p", "pre", "s", "small",
  "span", "strike", "strong", "sub", "sup", "table", "tbody", "td", "tfoot",
  "th", "thead", "tr", "tt", "u", "ul",
]);

const HTML_VOID_TAGS = new Set(["br", "hr", "img"]);

const HTML_ALLOWED_ATTRS = new Set([
  "align", "alt", "bgcolor", "border", "cellpadding", "cellspacing", "class",
  "color", "colspan", "face", "height", "href", "hspace", "rowspan", "size",
  "src", "style", "target", "title", "valign", "vspace", "width",
]);

/** Tags that can execute, load or frame something: removed with their content. */
const HTML_BANNED = [
  "script", "style", "iframe", "object", "embed", "link", "meta", "form",
  "input", "button", "select", "textarea", "svg", "math", "base", "applet",
  "frame", "frameset", "template", "audio", "video", "source",
].join("|");

function escapeText(value: string): string {
  return value
    .replace(/&(?![a-zA-Z#][a-zA-Z0-9]{0,8};)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function safeHtmlUrl(value: string): string {
  const url = value.trim();
  if (!url) return "";
  if (/^(https:\/\/|\/|#|mailto:)/i.test(url)) return url.slice(0, 500);
  return "";
}

function safeInlineStyle(value: string): string {
  return value
    .replace(/[<>]/g, "")
    .replace(
      /(expression|javascript:|vbscript:|@import|behavior\s*:|-moz-binding)/gi,
      "",
    )
    .replace(/position\s*:\s*fixed/gi, "position:static")
    .slice(0, 400);
}

function sanitizeAttributes(raw: string): string {
  const out: string[] = [];
  const re =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match: RegExpExecArray | null;
  let count = 0;
  while ((match = re.exec(raw)) && count < 24) {
    const name = match[1].toLowerCase();
    if (!HTML_ALLOWED_ATTRS.has(name)) continue;
    const value = match[2] ?? match[3] ?? match[4] ?? "";
    let clean = "";
    if (name === "href" || name === "src") {
      clean = safeHtmlUrl(value);
      if (!clean) continue;
      if (name === "src" && !/^https:\/\//i.test(clean)) continue;
    } else if (name === "style") {
      clean = safeInlineStyle(value);
      if (!clean) continue;
    } else if (name === "class") {
      clean = value.replace(/[^a-zA-Z0-9_ -]/g, "").slice(0, 120);
      if (!clean) continue;
    } else if (/^(width|height|size|border|colspan|rowspan|hspace|vspace)$/.test(name)) {
      clean = value.replace(/[^0-9%px]/gi, "").slice(0, 12);
      if (!clean) continue;
    } else {
      clean = value.replace(/[<>&"]/g, "").slice(0, 120);
      if (name === "color" || name === "bgcolor") {
        clean = clean.replace(/[^#0-9a-zA-Z(),. ]/g, "").slice(0, 40);
      }
    }
    out.push(`${name}="${clean.replace(/"/g, "&quot;")}"`);
    count += 1;
  }
  // a new tab opened from member HTML must not be able to reach back into the
  // app through window.opener
  if (
    out.some((attr) => attr.startsWith("target=")) &&
    !out.some((attr) => attr.startsWith("rel="))
  ) {
    out.push('rel="noopener noreferrer nofollow"');
  }
  return out.length ? ` ${out.join(" ")}` : "";
}

/**
 * Scrubs member-written HTML down to a decorative subset: no scripts, no
 * frames, no event handlers, no javascript: URLs, no fixed positioning. The
 * result is safe to drop into a profile (and still cannot script the app),
 * and the editor preview also runs it inside a sandboxed iframe.
 */
export function sanitizeCustomHtml(input: unknown): string {
  if (typeof input !== "string" || !input.trim()) return "";
  const source = input
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(new RegExp(`<(${HTML_BANNED})\\b[\\s\\S]*?<\\/\\1\\s*>`, "gi"), "")
    .replace(new RegExp(`<\\/?(${HTML_BANNED})\\b[^>]*>`, "gi"), "")
    .slice(0, 12000);

  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  let out = "";
  let last = 0;
  let tags = 0;
  let match: RegExpExecArray | null;
  while ((match = tagRe.exec(source)) && tags < 600) {
    out += escapeText(source.slice(last, match.index));
    last = tagRe.lastIndex;
    tags += 1;
    const closing = match[0].startsWith("</");
    const tag = match[1].toLowerCase();
    if (!HTML_ALLOWED_TAGS.has(tag)) continue;
    if (closing) {
      if (HTML_VOID_TAGS.has(tag)) continue;
      out += `</${tag}>`;
      continue;
    }
    const attrs = sanitizeAttributes(match[2] ?? "");
    out += HTML_VOID_TAGS.has(tag) ? `<${tag}${attrs} />` : `<${tag}${attrs}>`;
  }
  out += escapeText(source.slice(last));
  return out.trim().slice(0, 12000);
}

/**
 * Does this profile text contain markup we can actually render?
 *
 * Only tags from the allowed set count, so someone typing "i <3 this" keeps a
 * plain-text paragraph instead of being treated as HTML.
 */
export function hasHtmlMarkup(input: unknown): boolean {
  if (typeof input !== "string") return false;
  const tagRe = /<\s*\/?\s*([a-zA-Z][a-zA-Z0-9]*)/g;
  let match: RegExpExecArray | null;
  while ((match = tagRe.exec(input))) {
    if (HTML_ALLOWED_TAGS.has(match[1].toLowerCase())) return true;
  }
  return false;
}

/**
 * Member-written profile prose (bio, interests, favourites…).
 *
 * The same renderer feeds the published page, the editor preview and the
 * sandboxed theme preview: text without markup is returned untouched (line
 * breaks and all), and text with markup is scrubbed with the profile HTML
 * sanitizer so headings, lists, links and pictures show as design instead of
 * literal code. Typed line breaks are kept as <br /> around the markup.
 */
export function sanitizeProfileText(input: unknown): string {
  if (typeof input !== "string" || !input.trim()) return "";
  if (!hasHtmlMarkup(input)) return input;
  const withBreaks = input.replace(/\r\n/g, "\n").replace(/\n/g, "<br />");
  return sanitizeCustomHtml(withBreaks);
}

export function buildThemeCss(
  settings: ThemeSettings,
  customCss?: string,
): string {
  const generated = buildCss(settings);
  const custom = sanitizeScopedCss(customCss ?? settings.advancedCss ?? "");
  return custom ? `${generated}\n${custom}` : generated;
}

export function normalizeSettings(input: unknown): ThemeSettings {
  const base = defaultSettings();
  if (!input || typeof input !== "object") return base;
  const incoming: DeepPartial<ThemeSettings> = {};
  const raw = input as Partial<ThemeSettings>;
  for (const key of Object.keys(raw) as (keyof ThemeSettings)[]) {
    const value = raw[key];
    if (value === undefined || value === null) continue;
    (incoming as Record<string, unknown>)[key] = value;
  }
  const merged = mergeSettings(base, incoming);

  merged.background.color = safeColor(
    merged.background.color,
    base.background.color,
  );
  merged.background.imageUrl = safeBackgroundValue(merged.background.imageUrl);
  merged.background.overlay = Math.min(
    90,
    Math.max(0, Number(merged.background.overlay) || 0),
  );
  merged.colors = {
    text: safeColor(merged.colors.text, base.colors.text),
    heading: safeColor(merged.colors.heading, base.colors.heading),
    link: safeColor(merged.colors.link, base.colors.link),
    linkHover: safeColor(merged.colors.linkHover, base.colors.linkHover),
    muted: safeColor(merged.colors.muted, base.colors.muted),
    boxBg: safeColor(merged.colors.boxBg, base.colors.boxBg),
    boxBorder: safeColor(merged.colors.boxBorder, base.colors.boxBorder),
    headerText: safeColor(merged.colors.headerText, base.colors.headerText),
    headerFrom: safeColor(merged.colors.headerFrom, base.colors.headerFrom),
    headerTo: safeColor(merged.colors.headerTo, base.colors.headerTo),
  };
  merged.fonts.body = FONT_CHOICES.includes(merged.fonts.body)
    ? merged.fonts.body
    : base.fonts.body;
  merged.fonts.heading = FONT_CHOICES.includes(merged.fonts.heading)
    ? merged.fonts.heading
    : base.fonts.heading;
  merged.fonts.size = Math.min(
    18,
    Math.max(9, Math.round(Number(merged.fonts.size) || 11)),
  );
  merged.banner.imageUrl = safeBackgroundValue(merged.banner.imageUrl);
  merged.banner.title = String(merged.banner.title ?? "").slice(0, 80);
  merged.banner.titleColor = safeColor(
    merged.banner.titleColor,
    base.banner.titleColor,
  );
  merged.banner.height = Math.min(
    400,
    Math.max(40, Math.round(Number(merged.banner.height) || 120)),
  );
  merged.profilePic.border = safeColor(
    merged.profilePic.border,
    base.profilePic.border,
  );
  merged.profilePic.size = Math.min(
    320,
    Math.max(80, Math.round(Number(merged.profilePic.size) || 170)),
  );

  const order = Array.isArray(merged.layout.order)
    ? merged.layout.order.filter((key): key is SectionKey =>
        (SECTION_KEYS as readonly string[]).includes(key),
      )
    : [];
  merged.layout.order = [
    ...order,
    ...SECTION_KEYS.filter((key) => !order.includes(key)),
  ];
  merged.layout.columns = merged.layout.columns === 1 ? 1 : 2;

  merged.decorations = (Array.isArray(merged.decorations) ? merged.decorations : [])
    .slice(0, 24)
    .map((decoration, index): Decoration => {
      const kind = decoration?.kind === "image" ? "image" : "emoji";
      return {
        id: String(decoration?.id ?? `deco-${index}`).slice(0, 40),
        kind,
        value:
          kind === "image"
            ? safeImageUrl(decoration?.value)
            : String(decoration?.value ?? "✨").slice(0, 8),
        x: Math.min(100, Math.max(0, Number(decoration?.x) || 0)),
        y: Math.min(100, Math.max(0, Number(decoration?.y) || 0)),
        size: Math.min(400, Math.max(8, Number(decoration?.size) || 24)),
        rotate: Math.min(360, Math.max(-360, Number(decoration?.rotate) || 0)),
        opacity: Math.min(1, Math.max(0.05, Number(decoration?.opacity) || 1)),
        animation: (["none", "float", "spin", "sparkle"] as const).includes(
          decoration?.animation as "none",
        )
          ? (decoration?.animation as Decoration["animation"])
          : "none",
      };
    })
    .filter((decoration) => Boolean(decoration.value));

  merged.musicPlayer.label = String(merged.musicPlayer.label ?? "").slice(0, 40);
  // older saved layouts predate this option, so anything but an explicit false
  // keeps the full player
  merged.musicPlayer.controls = merged.musicPlayer.controls !== false;
  merged.advancedCss = sanitizeScopedCss(String(merged.advancedCss ?? ""));
  merged.customHtml = sanitizeCustomHtml(merged.customHtml);
  merged.version = 1;
  return merged;
}
