import { Infer, v } from "convex/values";

/* ------------------------------------------------------------------ */
/*  Validators                                                         */
/* ------------------------------------------------------------------ */

const decorationValidator = v.object({
  id: v.string(),
  kind: v.union(v.literal("emoji"), v.literal("image")),
  /**
   * `image` holds a picture URL. `emoji` is the shelf the editor has always
   * used for its own art and now holds a `pixel:<id>` token (see
   * lib/pixelDecor.ts), or one of the glyphs older layouts were saved with —
   * those render as their sprite too. The literal is kept as `emoji` so every
   * saved profile stays valid.
   */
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

/**
 * A custom size for one profile box, in pixels. Either side may be absent, so a
 * member can make a box taller without touching its width or vice versa.
 */
const boxSizeValidator = v.object({
  width: v.optional(v.number()),
  height: v.optional(v.number()),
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
    size: v.union(
      v.literal("auto"),
      v.literal("cover"),
      v.literal("contain"),
      /**
       * The member's own width/height. `cover` and `contain` keep the picture's
       * aspect ratio; `custom` stretches it to the two sliders.
       */
      v.literal("custom"),
    ),
    attachment: v.union(v.literal("scroll"), v.literal("fixed")),
    position: v.string(),
    /** Custom size width, as a percentage of the profile page (10–300). */
    width: v.number(),
    /** Custom size height, as a percentage of the profile page (10–300). */
    height: v.number(),
    /** 0 = left edge, 50 = centred, 100 = right edge. */
    posX: v.number(),
    /** 0 = top edge, 50 = centred, 100 = bottom edge. */
    posY: v.number(),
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
    /** highlight used by tabs, the music player and decorative accents */
    accent: v.string(),
    /** second highlight for gradients, hover states and trim */
    accent2: v.string(),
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
    /** crop focus, e.g. "center center" or "left top" */
    position: v.string(),
    /** 100 = cover, up to 200 = zoomed in */
    scale: v.number(),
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
    /**
     * Sizes the member dragged in the visual editor, keyed by box key. Empty for
     * a layout nobody has resized, so every existing theme keeps its own
     * proportions until a box is deliberately made bigger or smaller.
     */
    sizes: v.record(v.string(), boxSizeValidator),
  }),
  musicPlayer: v.object({
    skin: v.union(
      v.literal("classic"),
      v.literal("neon"),
      v.literal("goth"),
      v.literal("pixel"),
      v.literal("glitter"),
      v.literal("chrome"),
      v.literal("vapor"),
      v.literal("scene"),
      v.literal("emo"),
      v.literal("ornate"),
      v.literal("grunge"),
      v.literal("cyber"),
      v.literal("glass"),
      v.literal("matrix"),
      v.literal("pastel"),
      v.literal("sakura"),
      v.literal("dreamy"),
      v.literal("nature"),
      v.literal("cozy"),
      v.literal("mono"),
      v.literal("romantic"),
      v.literal("ocean"),
      v.literal("sunset"),
      v.literal("midnight"),
      v.literal("collage"),
      v.literal("arcade"),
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
  /**
   * How the theme draws its furniture. `variant` picks a whole design language
   * (tabs, panel shapes, picture frame, header treatment, player detailing),
   * `texture` adds a background pattern, and `presetId` records which catalogue
   * theme the page is currently based on. Optional on old saved layouts, which
   * are filled in by normalizeSettings().
   */
  design: v.object({
    variant: v.string(),
    texture: v.string(),
    presetId: v.string(),
    glow: v.boolean(),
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

/**
 * Everything the visual editor lets a member drag a size onto: every profile
 * section plus the boxes that are not sections (the player, the contact panel
 * and the member's own HTML).
 */
export const RESIZABLE_BOX_KEYS = [
  ...SECTION_KEYS,
  "musicPlayer",
  "contactBox",
  "customHtml",
] as const;

export type ResizableBoxKey = (typeof RESIZABLE_BOX_KEYS)[number];

export type BoxSize = { width?: number; height?: number };

export type BoxSizeLimits = {
  minWidth: number;
  minHeight: number;
  maxWidth: number;
  maxHeight: number;
};

/**
 * How small (and how large) each kind of box may get. A biography can be a
 * narrow column of text; a music player needs room for its transport buttons;
 * none of them may collapse to nothing or grow past any sane page width.
 */
const BOX_LIMITS: Record<ResizableBoxKey, BoxSizeLimits> = {
  aboutMe: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  whoIdLikeToMeet: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  details: { minWidth: 170, minHeight: 80, maxWidth: 1600, maxHeight: 2000 },
  interests: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  music: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  movies: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  tv: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  books: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  heroes: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  top8: { minWidth: 170, minHeight: 90, maxWidth: 1600, maxHeight: 2000 },
  friends: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  comments: { minWidth: 180, minHeight: 90, maxWidth: 1600, maxHeight: 2400 },
  testimonials: { minWidth: 170, minHeight: 80, maxWidth: 1600, maxHeight: 2400 },
  blog: { minWidth: 150, minHeight: 70, maxWidth: 1600, maxHeight: 2000 },
  musicPlayer: { minWidth: 200, minHeight: 70, maxWidth: 1600, maxHeight: 600 },
  contactBox: { minWidth: 150, minHeight: 80, maxWidth: 1600, maxHeight: 1200 },
  customHtml: { minWidth: 150, minHeight: 60, maxWidth: 1600, maxHeight: 2400 },
};

export const DEFAULT_BOX_LIMITS: BoxSizeLimits = {
  minWidth: 150,
  minHeight: 70,
  maxWidth: 1600,
  maxHeight: 2000,
};

export function isResizableBoxKey(value: unknown): value is ResizableBoxKey {
  return (
    typeof value === "string" &&
    (RESIZABLE_BOX_KEYS as readonly string[]).includes(value)
  );
}

export function boxSizeLimits(key: string): BoxSizeLimits {
  return isResizableBoxKey(key) ? BOX_LIMITS[key] : DEFAULT_BOX_LIMITS;
}

/**
 * Keeps only real, in-range box sizes. Called on every saved layout, so a
 * hand-written or older document can never produce a zero-width box or a size
 * the browser would refuse to lay out.
 */
export function normalizeBoxSizes(input: unknown): Record<string, BoxSize> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const raw = input as Record<string, unknown>;
  const out: Record<string, BoxSize> = {};
  for (const key of RESIZABLE_BOX_KEYS) {
    const value = raw[key];
    if (!value || typeof value !== "object") continue;
    const limits = boxSizeLimits(key);
    const width = Number((value as BoxSize).width);
    const height = Number((value as BoxSize).height);
    const size: BoxSize = {};
    if (Number.isFinite(width) && width > 0) {
      size.width = Math.round(
        Math.min(limits.maxWidth, Math.max(limits.minWidth, width)),
      );
    }
    if (Number.isFinite(height) && height > 0) {
      size.height = Math.round(
        Math.min(limits.maxHeight, Math.max(limits.minHeight, height)),
      );
    }
    if (size.width !== undefined || size.height !== undefined) out[key] = size;
  }
  return out;
}

/** The saved size for a box, if the member resized it. */
export function boxSizeFor(
  settings: Pick<ThemeSettings, "layout">,
  key: string,
): BoxSize | undefined {
  return settings.layout.sizes?.[key];
}

/**
 * Keeps the sizes a member dragged when a different theme is applied.
 *
 * A member's box sizes are their own work, not part of the theme: installing a
 * layout changes the furniture around the boxes. Sizes are pixels, so they
 * drop onto any theme without breaking its CSS; normalizeBoxSizes clamps them
 * if the new theme can show less room. A member who has never resized anything
 * keeps the theme's own proportions.
 */
export function withMemberBoxSizes(
  settings: ThemeSettings,
  previous: Pick<ThemeSettings, "layout"> | undefined,
): ThemeSettings {
  const sizes = normalizeBoxSizes(previous?.layout?.sizes ?? {});
  if (!Object.keys(sizes).length) return settings;
  return { ...settings, layout: { ...settings.layout, sizes } };
}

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
  "chrome",
  "vapor",
  "scene",
  "emo",
  "ornate",
  "grunge",
  "cyber",
  "glass",
  "matrix",
  "pastel",
  "sakura",
  "dreamy",
  "nature",
  "cozy",
  "mono",
  "romantic",
  "ocean",
  "sunset",
  "midnight",
  "collage",
  "arcade",
  "hidden",
] as const;

/** Whole design languages a theme can be built on. */
export const THEME_VARIANTS = [
  "classic",
  "chrome",
  "pixel",
  "vapor",
  "scene",
  "emo",
  "goth",
  "grunge",
  "cyber",
  "terminal",
  "glass",
  "pastel",
  "dreamy",
  "nature",
  "cozy",
  "minimal",
  "mono",
  "romantic",
  "collage",
] as const;

export type ThemeVariant = (typeof THEME_VARIANTS)[number];

export const THEME_TEXTURES = [
  "none",
  "scanlines",
  "grid",
  "dots",
  "paper",
  "stars",
  "noise",
] as const;

export type ThemeTexture = (typeof THEME_TEXTURES)[number];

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
      width: 100,
      height: 100,
      posX: 0,
      posY: 0,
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
      accent: "#4a7fb5",
      accent2: "#cc0000",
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
      position: "center center",
      scale: 100,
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
      sizes: {},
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
    design: {
      variant: "classic",
      texture: "none",
      presetId: "classic-blue",
      glow: false,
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
  "nature",
  "minimal",
  "chrome",
  "dreamy",
  "webcore",
  "arcade",
  "terminal",
] as const;

export type ThemeCategory = (typeof THEME_CATEGORIES)[number];

/**
 * The twelve browsing groups. They are broader than `category` (which the
 * layout gallery uses for publishing) so the profile theme gallery can offer
 * the familiar, combined filter list without changing any saved category.
 */
export const THEME_GROUPS = [
  "classic",
  "y2k",
  "scene",
  "emo",
  "goth",
  "grunge",
  "cyber",
  "cute",
  "dreamy",
  "nature",
  "minimal",
] as const;

export type ThemeGroup = (typeof THEME_GROUPS)[number];

export const THEME_GROUP_LABELS: Record<ThemeGroup | "all", string> = {
  all: "All Themes",
  classic: "Classic MySpace",
  y2k: "Y2K and Retro",
  scene: "Scene and Scenecore",
  emo: "Emo and Alternative",
  goth: "Gothic and Dark",
  grunge: "Grunge and Punk",
  cyber: "Cyber and Futuristic",
  cute: "Cute and Pastel",
  dreamy: "Dreamy and Fantasy",
  nature: "Nature and Atmospheric",
  minimal: "Minimal and Custom",
};

const CATEGORY_GROUP: Record<ThemeCategory, ThemeGroup> = {
  classic: "classic",
  emo: "emo",
  scene: "scene",
  goth: "goth",
  punk: "grunge",
  indie: "grunge",
  grunge: "grunge",
  y2k: "y2k",
  cyber: "cyber",
  anime: "cute",
  glitter: "cute",
  pink: "cute",
  pastel: "cute",
  dark: "goth",
  romantic: "goth",
  music: "y2k",
  gaming: "y2k",
  kawaii: "cute",
  vintage: "classic",
  nature: "nature",
  minimal: "minimal",
  chrome: "y2k",
  dreamy: "dreamy",
  webcore: "classic",
  arcade: "y2k",
  terminal: "cyber",
};

export type Preset = {
  id: string;
  name: string;
  category: ThemeCategory;
  /** Optional: older presets derive their group from their category. */
  group?: ThemeGroup;
  description: string;
  tags: string[];
  keywords: string[];
  patch: DeepPartial<ThemeSettings>;
};

/** The group a preset belongs to, including presets saved before groups. */
export function presetGroup(preset: Preset): ThemeGroup {
  return preset.group ?? CATEGORY_GROUP[preset.category] ?? "classic";
}

const dots = (dot: string, bg: string) =>
  `radial-gradient(${dot} 1px, transparent 1px), radial-gradient(${dot} 1px, ${bg} 1px)`;

const BASE_PRESETS: Preset[] = [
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

/**
 * The original themes predate the design-token system, so they get a
 * compatible design language here. Their names, ids, colours, fonts, pictures
 * and every saved user setting stay untouched — only the once-unstyled tabs
 * and player gain a coordinated shape and skin.
 */
const ORIGINAL_DESIGN: Record<
  string,
  { variant: ThemeVariant; texture: ThemeTexture; skin?: (typeof MUSIC_SKINS)[number]; glow?: boolean }
> = {
  "classic-blue": { variant: "classic", texture: "none" },
  "emo-2006": { variant: "emo", texture: "noise", skin: "emo", glow: true },
  "scene-neon": { variant: "scene", texture: "scanlines", skin: "neon" },
  "goth-vampire": { variant: "goth", texture: "noise", skin: "ornate", glow: true },
  "pink-glitter": { variant: "pastel", texture: "stars", skin: "glitter" },
  "y2k-cyber": { variant: "cyber", texture: "grid", skin: "cyber", glow: true },
  "anime-fanpage": { variant: "pastel", texture: "dots", skin: "pastel" },
  "grunge-scrapbook": { variant: "collage", texture: "paper", skin: "grunge" },
  "kawaii-pastel": { variant: "pastel", texture: "dots", skin: "pastel" },
  "retro-gaming": { variant: "pixel", texture: "grid", skin: "arcade" },
  "dark-romantic": { variant: "romantic", texture: "noise", skin: "romantic" },
  "indie-zine": { variant: "grunge", texture: "paper", skin: "collage" },
};

for (const preset of BASE_PRESETS) {
  const design = ORIGINAL_DESIGN[preset.id];
  if (!design) continue;
  preset.patch.design = {
    variant: design.variant,
    texture: design.texture,
    presetId: preset.id,
    glow: design.glow ?? false,
  };
  if (!preset.patch.musicPlayer?.skin && design.skin) {
    preset.patch.musicPlayer = { ...preset.patch.musicPlayer, skin: design.skin };
  }
}

/* ------------------------------------------------------------------ */
/*  The full profile theme catalogue                                   */
/* ------------------------------------------------------------------ */

/**
 * A compact description of one catalogue theme. Colours, type, box shapes,
 * banner treatment, picture frame, player skin and the whole `variant` design
 * language are filled in together, so a theme is never only a background
 * colour: it changes the tabs, panels, heading bars and music player too.
 */
type PresetSpec = {
  id: string;
  name: string;
  group: ThemeGroup;
  category: ThemeCategory;
  variant: ThemeVariant;
  skin: (typeof MUSIC_SKINS)[number];
  description: string;
  tags?: string[];
  keywords?: string[];
  colors?: string[];
  bg: string;
  bgImage?: string;
  overlay?: number;
  text: string;
  heading: string;
  link: string;
  linkHover?: string;
  muted?: string;
  box: string;
  border: string;
  headerFrom: string;
  headerTo: string;
  headerText?: string;
  accent?: string;
  accent2?: string;
  font: string;
  headingFont?: string;
  size?: number;
  radius?: number;
  borderWidth?: number;
  borderStyle?: "solid" | "dashed" | "dotted" | "double";
  shadow?: boolean;
  bannerTitle?: string;
  bannerColor?: string;
  bannerFont?: string;
  bannerHeight?: number;
  bannerAlign?: "left" | "center" | "right";
  picRound?: boolean;
  picBorder?: string;
  picSize?: number;
  texture?: ThemeTexture;
  columns?: 1 | 2;
  glow?: boolean;
  effects?: Partial<ThemeSettings["effects"]>;
  decorations?: Decoration[];
};

const deco = (
  value: string,
  x: number,
  y: number,
  size = 26,
  animation: Decoration["animation"] = "float",
): Decoration => ({
  id: `deco-${value}-${x}-${y}`,
  kind: "emoji",
  value,
  x,
  y,
  size,
  rotate: 0,
  opacity: 0.9,
  animation,
});

function themePreset(spec: PresetSpec): Preset {
  const tags = spec.tags ?? [];
  const keywords = [
    ...new Set([
      ...(spec.keywords ?? []),
      ...tags,
      ...(spec.colors ?? []),
      spec.category,
      THEME_GROUP_LABELS[spec.group],
    ]),
  ];
  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    group: spec.group,
    description: spec.description,
    tags,
    keywords,
    patch: {
      background: {
        color: spec.bg,
        imageUrl: spec.bgImage ?? "",
        repeat: spec.bgImage && spec.bgImage.includes("gradient") ? "no-repeat" : "repeat",
        size: spec.bgImage ? "cover" : "auto",
        attachment: "scroll",
        position: "center top",
        overlay: spec.overlay ?? 0,
      },
      colors: {
        text: spec.text,
        heading: spec.heading,
        link: spec.link,
        linkHover: spec.linkHover ?? spec.accent2 ?? spec.link,
        muted: spec.muted ?? fade(spec.text, 0.72),
        boxBg: spec.box,
        boxBorder: spec.border,
        headerText: spec.headerText ?? "#ffffff",
        headerFrom: spec.headerFrom,
        headerTo: spec.headerTo,
        accent: spec.accent ?? spec.headerFrom,
        accent2: spec.accent2 ?? spec.link,
      },
      fonts: {
        body: spec.font,
        heading: spec.headingFont ?? spec.font,
        size: spec.size ?? 11,
      },
      boxes: {
        radius: spec.radius ?? 0,
        borderWidth: spec.borderWidth ?? 1,
        borderStyle: spec.borderStyle ?? "solid",
        shadow: spec.shadow ?? false,
      },
      banner: {
        imageUrl: "",
        height: spec.bannerHeight ?? 120,
        title: spec.bannerTitle ?? spec.name,
        titleColor: spec.bannerColor ?? spec.headerText ?? "#ffffff",
        titleFont: spec.bannerFont ?? spec.headingFont ?? spec.font,
        align: spec.bannerAlign ?? "center",
      },
      profilePic: {
        position: "left",
        rounded: spec.picRound ?? false,
        border: spec.picBorder ?? spec.accent ?? spec.border,
        size: spec.picSize ?? 170,
      },
      ...(spec.columns ? { layout: { columns: spec.columns } } : {}),
      musicPlayer: { skin: spec.skin },
      design: {
        variant: spec.variant,
        texture: spec.texture ?? "none",
        presetId: spec.id,
        glow: spec.glow ?? false,
      },
      effects: spec.effects ?? {},
      decorations: spec.decorations ?? [],
      advancedCss: "",
    },
  };
}

/**
 * Additional catalogue themes. The original presets above are kept exactly as
 * they were — these arrays are appended, never replace them, and no id is
 * reused.
 */
const NEW_PROFILE_PRESETS: Preset[] = [
  /* ---------------- Classic MySpace and nostalgic internet ---------------- */
  themePreset({
    id: "classic-myspace", name: "Classic MySpace", group: "classic", category: "classic",
    variant: "classic", skin: "classic",
    description: "Authentic mid-2000s boxes: raised tabs, a navy header bar, Verdana text and a dotted blue page.",
    tags: ["myspace", "classic", "2006", "blue", "web 2.0"], colors: ["blue", "white"],
    bg: "#d9d3c4", bgImage: "radial-gradient(rgba(40,80,130,0.18) 1px, transparent 1px)", texture: "none",
    text: "#1b1b1b", heading: "#14355c", link: "#0033cc", linkHover: "#c0392b", muted: "#5d5a52",
    box: "#fffdf6", border: "#7a8fa6", headerFrom: "#1b3f66", headerTo: "#4a7ba6",
    accent: "#2f6f9f", accent2: "#c0392b", font: "Verdana, Geneva, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    bannerTitle: "xX the one and only Xx", bannerFont: "Georgia, 'Times New Roman', serif",
  }),
  themePreset({
    id: "y2k-chrome", name: "Y2K Chrome", group: "y2k", category: "chrome",
    variant: "chrome", skin: "chrome",
    description: "Liquid-metal chrome frames, glossy controls and silver bevels — the future as imagined in 2001.",
    tags: ["y2k", "chrome", "silver", "metallic", "glossy"], colors: ["silver", "blue", "white"],
    bg: "#c6d0da", bgImage: "linear-gradient(160deg,#f7fbff 0%,#c9d4de 45%,#eef3f8 55%,#9aa7b4 100%)",
    text: "#15202b", heading: "#0f1a24", link: "#0a4b8c", linkHover: "#2b6cb0", muted: "#4d5b68",
    box: "#eef3f7", border: "#ffffff", headerFrom: "#f7fafc", headerTo: "#8e9aa7", headerText: "#10151b",
    accent: "#7fa7c9", accent2: "#2b6cb0", font: "'Trebuchet MS', Helvetica, sans-serif",
    radius: 10, shadow: true, bannerTitle: "~*~ chrome dream ~*~", texture: "none",
  }),
  themePreset({
    id: "digital-nostalgia", name: "Digital Nostalgia", group: "classic", category: "webcore",
    variant: "pixel", skin: "pixel",
    description: "Pixel details, chunky web buttons and old-school decorations on a warm beige page.",
    tags: ["pixel", "retro", "old web", "graphics", "beige"], colors: ["beige", "blue", "orange"],
    bg: "#e8e4d8", bgImage: "radial-gradient(#223a7a 1px, transparent 1px)", texture: "dots",
    text: "#1a1a2e", heading: "#223a7a", link: "#1f4fd8", linkHover: "#d81e5b", muted: "#5a574d",
    box: "#f8f6ee", border: "#223a7a", headerFrom: "#223a7a", headerTo: "#5577b8",
    accent: "#ff8c00", accent2: "#d81e5b", font: "'Courier New', Courier, monospace", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 2, bannerTitle: "welcome to my page", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "webcore", name: "Webcore", group: "classic", category: "webcore",
    variant: "classic", skin: "classic",
    description: "Browser-inspired panels, plain old-web links and a toolbar header that feels like 2004.",
    tags: ["webcore", "browser", "old web", "links", "toolbar"], colors: ["white", "blue", "grey"],
    bg: "#f4f1e8", text: "#111111", heading: "#0b4f9c", link: "#0645ad", linkHover: "#d93025", muted: "#5f5f5f",
    box: "#ffffff", border: "#9aa0a6", headerFrom: "#d9d9d9", headerTo: "#f2f2f2", headerText: "#111111",
    accent: "#1a73e8", accent2: "#d93025", font: "Arial, Helvetica, sans-serif", headingFont: "Tahoma, Verdana, sans-serif",
    bannerTitle: "my homepage", bannerFont: "Tahoma, Verdana, sans-serif", radius: 2, shadow: true,
  }),
  themePreset({
    id: "y2k-internet", name: "Y2K Internet", group: "y2k", category: "y2k",
    variant: "chrome", skin: "chrome",
    description: "Glossy gradients, metallic highlights and vivid cyan-magenta accents from the early 2000s web.",
    tags: ["y2k", "glossy", "internet", "cyan", "metallic"], colors: ["cyan", "pink", "white"],
    bg: "#dff3ff", bgImage: "linear-gradient(160deg,#ffffff 0%,#b9e6ff 48%,#e8f9ff 52%,#7fd0ff 100%)",
    text: "#0b1b3a", heading: "#003c8f", link: "#0060cc", linkHover: "#c2185b", muted: "#4b5d78",
    box: "#ffffff", border: "#89c9ff", headerFrom: "#0057c8", headerTo: "#00c2ff",
    accent: "#ff2d95", accent2: "#ffd400", font: "'Trebuchet MS', Helvetica, sans-serif",
    radius: 12, shadow: true, bannerTitle: "welcome 2 my world", texture: "dots",
  }),
  themePreset({
    id: "retro-arcade", name: "Retro Arcade", group: "y2k", category: "arcade",
    variant: "pixel", skin: "arcade",
    description: "Pixel fonts, arcade marquee panels, hard shadows and a scanline grid straight from the cabinet.",
    tags: ["arcade", "pixel", "game", "neon", "scanlines"], colors: ["black", "green", "yellow", "pink"],
    bg: "#070713", text: "#eaf6ff", heading: "#ffe066", link: "#33ff99", linkHover: "#ff2d95", muted: "#93a4b8",
    box: "#101026", border: "#33ff99", headerFrom: "#ff2d95", headerTo: "#7b2ff7",
    accent: "#ffe066", accent2: "#33ff99", font: "'Courier New', Courier, monospace", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 3, bannerTitle: "PRESS START", bannerFont: "Impact, Charcoal, sans-serif", texture: "grid",
    effects: { glowBorders: true }, decorations: [deco("👾", 92, 24, 30, "float")],
  }),
  themePreset({
    id: "vaporwave", name: "Vaporwave", group: "y2k", category: "y2k",
    variant: "vapor", skin: "vapor",
    description: "Pink-to-purple sunset gradients, a retro perspective grid and neon player controls.",
    tags: ["vaporwave", "synthwave", "neon", "grid", "sunset"], colors: ["pink", "purple", "cyan"],
    bg: "#2a0745", bgImage: "linear-gradient(180deg,#ff9de2 0%,#8a4fff 45%,#2a0745 100%)", overlay: 18, texture: "grid",
    text: "#fff4ff", heading: "#ffd6ff", link: "#64f7ff", linkHover: "#ffd166", muted: "#d6b8e8",
    box: "rgba(35,8,60,0.82)", border: "#ff5ec4", headerFrom: "#c2187a", headerTo: "#5b21b6",
    accent: "#64f7ff", accent2: "#ffd166", font: "Verdana, Geneva, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    bannerTitle: "A E S T H E T I C", bannerFont: "Impact, Charcoal, sans-serif", glow: true,
  }),

  /* ------------------------ Scene and scenecore -------------------------- */
  themePreset({
    id: "scene-kid", name: "Scene Kid", group: "scene", category: "scene",
    variant: "scene", skin: "scene",
    description: "Layered hot-pink and cyan graphics, expressive type, sticker frames and bright buttons.",
    tags: ["scene", "pink", "cyan", "stickers", "colorful"], colors: ["pink", "cyan", "yellow"],
    bg: "#fff0fa", bgImage: "radial-gradient(rgba(255,45,149,0.22) 1px, transparent 1px)", texture: "dots",
    text: "#2a0a2a", heading: "#c4007f", link: "#006fa8", linkHover: "#c2185b", muted: "#6b4a66",
    box: "#ffffff", border: "#ff5ec4", headerFrom: "#ff2d95", headerTo: "#38d9f5",
    accent: "#ffdd00", accent2: "#7b2ff7", font: "'Comic Sans MS', 'Comic Sans', cursive",
    radius: 10, borderWidth: 2, shadow: true, bannerTitle: "xX rawr Xx",
    decorations: [deco("⭐", 6, 18, 30, "sparkle"), deco("💖", 90, 64, 28, "float")],
  }),
  themePreset({
    id: "scenecore", name: "Scenecore", group: "scene", category: "scene",
    variant: "scene", skin: "scene",
    description: "Colourful visual chaos: stars, hearts, stickers, patterned panels and playful type.",
    tags: ["scenecore", "chaos", "stars", "hearts", "stickers"], colors: ["purple", "yellow", "green", "pink"],
    bg: "#1a0630", bgImage: "linear-gradient(135deg, rgba(255,79,216,0.24) 0 25%, rgba(89,255,239,0.18) 25% 50%, rgba(255,239,90,0.16) 50% 75%, rgba(140,255,90,0.18) 75% 100%)", overlay: 14, texture: "stars",
    text: "#fff4ff", heading: "#ffef5a", link: "#59ffef", linkHover: "#ff8ae2", muted: "#c6b3dd",
    box: "#2b0b4a", border: "#ff4fd8", headerFrom: "#ff4fd8", headerTo: "#59ffef", headerText: "#14001f",
    accent: "#ffef5a", accent2: "#8cff5a", font: "'Comic Sans MS', 'Comic Sans', cursive", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 2, bannerTitle: "SCENECORE 4EVER", bannerFont: "Impact, Charcoal, sans-serif",
    decorations: [deco("🌟", 8, 30, 28, "sparkle"), deco("💫", 92, 12, 24, "float")],
  }),
  themePreset({
    id: "neon-scene", name: "Neon Scene", group: "scene", category: "scene",
    variant: "cyber", skin: "neon", glow: true,
    description: "Black backgrounds with neon pink and cyan glow, purple highlights and lit borders.",
    tags: ["neon", "scene", "pink", "cyan", "glow"], colors: ["black", "pink", "cyan", "purple"],
    bg: "#07060d", texture: "scanlines",
    text: "#f4ecff", heading: "#ff4fd8", link: "#46f4ff", linkHover: "#b7ff2f", muted: "#a99bc0",
    box: "#110e1c", border: "#ff4fd8", headerFrom: "#ff2fb9", headerTo: "#6b2bff",
    accent: "#46f4ff", accent2: "#b7ff2f", font: "Verdana, Geneva, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    bannerTitle: "scene kid 4 ever", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "rainbow-scene", name: "Rainbow Scene", group: "scene", category: "scene",
    variant: "scene", skin: "scene",
    description: "Vivid rainbow gradients, coordinated borders and a different colour in every corner.",
    tags: ["rainbow", "scene", "colourful", "stripes", "bright"], colors: ["rainbow", "pink", "blue", "yellow", "green"],
    bg: "#fffbe8", bgImage: "repeating-linear-gradient(135deg, rgba(255,45,149,0.16) 0 22px, rgba(255,212,0,0.16) 22px 44px, rgba(56,182,255,0.16) 44px 66px, rgba(67,209,122,0.16) 66px 88px)", texture: "dots",
    text: "#1b1030", heading: "#c4007f", link: "#0057cc", linkHover: "#6b21a8", muted: "#5f5570",
    box: "#ffffff", border: "#ff9f1c", headerFrom: "#ff2d95", headerTo: "#38b6ff",
    accent: "#ffd400", accent2: "#43d17a", font: "'Comic Sans MS', 'Comic Sans', cursive", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 2, bannerTitle: "rainbow rave", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "scene-nostalgia", name: "Scene Nostalgia", group: "scene", category: "scene",
    variant: "scene", skin: "glitter",
    description: "Glitter textures, expressive icons and the pastel-pink social network look of 2009.",
    tags: ["scene", "glitter", "nostalgia", "pink", "icons"], colors: ["pink", "silver", "purple"],
    bg: "#fdeff8", bgImage: "linear-gradient(135deg, rgba(255,255,255,0.8), rgba(255,194,224,0.45) 50%, rgba(255,255,255,0.8))", texture: "dots",
    text: "#2a1024", heading: "#b5179e", link: "#7b2ff7", linkHover: "#ff5ec4", muted: "#6b4a60",
    box: "#fffafd", border: "#e0b3d0", headerFrom: "#b5179e", headerTo: "#f7a8d8",
    accent: "#c0c0c0", accent2: "#ff5ec4", font: "'Comic Sans MS', 'Comic Sans', cursive", headingFont: "Georgia, 'Times New Roman', serif",
    radius: 8, shadow: true, bannerTitle: "xoxo scene queen", effects: { glitterText: true },
  }),

  /* ------------------------- Emo and alternative ------------------------- */
  themePreset({
    id: "classic-emo", name: "Classic Emo", group: "emo", category: "emo",
    variant: "emo", skin: "emo", glow: true,
    description: "Black panels, dark-red accents, distressed texture and the original broken-heart typography.",
    tags: ["emo", "black", "red", "dark", "distressed"], colors: ["black", "red", "purple"],
    bg: "#0a0a0a", texture: "noise",
    text: "#e8e2e6", heading: "#ffffff", link: "#ff2b4e", linkHover: "#8e44ad", muted: "#a39aa1",
    box: "#141114", border: "#4a1018", headerFrom: "#6d0f1d", headerTo: "#170307",
    accent: "#c1122f", accent2: "#8e44ad", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    shadow: true, bannerTitle: "x_x broken hearts club x_x", bannerFont: "'Comic Sans MS', 'Comic Sans', cursive",
    effects: { glowBorders: true }, decorations: [deco("🖤", 92, 14, 24, "float")],
  }),
  themePreset({
    id: "emo-band", name: "Emo Band", group: "emo", category: "music",
    variant: "emo", skin: "emo",
    description: "Album-art panels, dark stage lighting and dramatic gold-on-black accents for tour kids.",
    tags: ["emo", "band", "album", "music", "dark"], colors: ["black", "red", "gold"],
    bg: "#0d0c10", texture: "scanlines",
    text: "#f0ecef", heading: "#ffd166", link: "#ff4d6d", linkHover: "#ffd166", muted: "#a09aa6",
    box: "#161419", border: "#2e2833", headerFrom: "#2b1b3d", headerTo: "#0d0c10",
    accent: "#ff4d6d", accent2: "#ffd166", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    bannerTitle: "NOW PLAYING: SAD SONGS", bannerFont: "Impact, Charcoal, sans-serif",
    decorations: [deco("🎸", 6, 22, 28, "float")],
  }),
  themePreset({
    id: "emo-diary", name: "Emo Diary", group: "emo", category: "emo",
    variant: "cozy", skin: "cozy", columns: 1,
    description: "A ruled journal page, handwritten headings, dark ink and a personal status section.",
    tags: ["emo", "diary", "journal", "handwritten", "paper"], colors: ["cream", "burgundy", "brown"],
    bg: "#f2ede4", bgImage: "repeating-linear-gradient(0deg, rgba(70,90,120,0.14) 0 1px, transparent 1px 22px)", texture: "paper",
    text: "#241f1b", heading: "#5b2333", link: "#8a2846", linkHover: "#1f3a5f", muted: "#5f574d",
    box: "#fffdf6", border: "#c9b8a5", headerFrom: "#5b2333", headerTo: "#8a2846",
    accent: "#b08d57", accent2: "#1f3a5f", font: "'Courier New', Courier, monospace", headingFont: "'Brush Script MT', cursive",
    radius: 2, borderStyle: "solid", bannerTitle: "dear diary", bannerFont: "'Brush Script MT', cursive",
    effects: { fallingHearts: true },
  }),
  themePreset({
    id: "emo-romance", name: "Emo Romance", group: "emo", category: "romantic",
    variant: "romantic", skin: "romantic",
    description: "Dark roses, hearts, dramatic script headings and deep-red romantic trim.",
    tags: ["emo", "romance", "roses", "hearts", "dark"], colors: ["black", "red", "pink", "gold"],
    bg: "#12060a", bgImage: "radial-gradient(rgba(215,38,61,0.22) 2px, transparent 2px)", texture: "noise",
    text: "#f3e6ea", heading: "#ffb3c1", link: "#ff5c8a", linkHover: "#d4af37", muted: "#b9a1a8",
    box: "#1d0b11", border: "#5c1a2b", headerFrom: "#7a1f33", headerTo: "#2a0a11",
    accent: "#d7263d", accent2: "#d4af37", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    bannerTitle: "love is a wound", bannerFont: "'Brush Script MT', cursive",
    effects: { fallingHearts: true, glowBorders: true }, decorations: [deco("🌹", 90, 20, 30, "float")],
  }),
  themePreset({
    id: "black-and-red", name: "Black and Red", group: "emo", category: "emo",
    variant: "mono", skin: "emo",
    description: "Pure black panels, bright red highlights, heavy type and hard-edged contrast.",
    tags: ["black", "red", "bold", "high contrast", "emo"], colors: ["black", "red", "white"],
    bg: "#000000", texture: "scanlines",
    text: "#f5f5f5", heading: "#ff1f3d", link: "#ff4d6d", linkHover: "#ffffff", muted: "#a3a3a3",
    box: "#0d0d0d", border: "#a3001b", headerFrom: "#d90429", headerTo: "#6a0010",
    accent: "#ff1f3d", accent2: "#ffffff", font: "Arial, Helvetica, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 3, bannerTitle: "BLACK / RED", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "purple-emo", name: "Purple Emo", group: "emo", category: "emo",
    variant: "emo", skin: "midnight", glow: true,
    description: "Black-violet gradients, luminous lilac highlights and atmospheric heartbreak.",
    tags: ["emo", "purple", "violet", "dark", "atmospheric"], colors: ["black", "purple", "pink"],
    bg: "#0b0714", bgImage: "linear-gradient(180deg, rgba(91,33,182,0.32), rgba(11,7,20,0.95))", texture: "stars",
    text: "#ece6f7", heading: "#d9c2ff", link: "#b98cff", linkHover: "#ff4d6d", muted: "#a79bbd",
    box: "#150f22", border: "#4c2a7a", headerFrom: "#5b21b6", headerTo: "#1e0a36",
    accent: "#a855f7", accent2: "#ff4d6d", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    bannerTitle: "violet heartbreak", effects: { glowBorders: true },
  }),

  /* -------------------------- Gothic and dark ---------------------------- */
  themePreset({
    id: "classic-gothic", name: "Classic Gothic", group: "goth", category: "goth",
    variant: "goth", skin: "ornate",
    description: "Deep black, ornate double frames, gold serif type and cathedral gloom.",
    tags: ["gothic", "ornate", "gold", "serif", "dark"], colors: ["black", "gold", "burgundy"],
    bg: "#0d0b0f", texture: "noise",
    text: "#e9e0d6", heading: "#d4af37", link: "#c9a227", linkHover: "#7d1f2b", muted: "#b3a69a",
    box: "#151216", border: "#5a4a2f", headerFrom: "#1c1712", headerTo: "#3b2c18",
    accent: "#d4af37", accent2: "#7d1f2b", font: "Georgia, 'Times New Roman', serif", headingFont: "Palatino, 'Palatino Linotype', serif",
    borderWidth: 3, borderStyle: "double", shadow: true, bannerTitle: "MEMENTO MORI",
    bannerFont: "Palatino, 'Palatino Linotype', serif", decorations: [deco("🦇", 91, 16, 26, "float")],
  }),
  themePreset({
    id: "victorian-gothic", name: "Victorian Gothic", group: "goth", category: "goth",
    variant: "goth", skin: "ornate",
    description: "Antique paper, ornamental borders, sepia lace and elegant Victorian headings.",
    tags: ["victorian", "gothic", "antique", "ornate", "sepia"], colors: ["brown", "gold", "burgundy", "cream"],
    bg: "#1e1714", bgImage: "repeating-linear-gradient(115deg, rgba(190,160,110,0.06) 0 2px, transparent 2px 5px)", texture: "paper",
    text: "#efe4d2", heading: "#cbb27a", link: "#b99a5b", linkHover: "#6d1f2e", muted: "#b6a78f",
    box: "#2a211c", border: "#7a6142", headerFrom: "#3a2c22", headerTo: "#1b1410",
    accent: "#9c7a3c", accent2: "#6d1f2e", font: "Palatino, 'Palatino Linotype', serif", headingFont: "'Times New Roman', Times, serif",
    borderStyle: "double", shadow: true, bannerTitle: "THE HOUSE OF LEAVES", bannerFont: "'Times New Roman', Times, serif",
  }),
  themePreset({
    id: "romantic-gothic", name: "Romantic Gothic", group: "goth", category: "romantic",
    variant: "romantic", skin: "romantic",
    description: "Dark florals, lace-inspired borders, deep red accents and rose-petal romance.",
    tags: ["romantic", "gothic", "roses", "lace", "dark"], colors: ["black", "red", "pink", "gold"],
    bg: "#17090d", bgImage: "radial-gradient(rgba(201,24,74,0.2) 2px, transparent 2px)", texture: "noise",
    text: "#f6e7ea", heading: "#ffc2d1", link: "#ff8fab", linkHover: "#d4af37", muted: "#c2a5ac",
    box: "#221016", border: "#7d2b3f", headerFrom: "#7d2b3f", headerTo: "#2a0a11",
    accent: "#c9184a", accent2: "#d4af37", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    borderStyle: "double", bannerTitle: "eternally yours", bannerFont: "'Brush Script MT', cursive",
    effects: { fallingHearts: true }, decorations: [deco("🌹", 6, 24, 30, "float")],
  }),
  themePreset({
    id: "cyber-goth", name: "Cyber Goth", group: "goth", category: "cyber",
    variant: "cyber", skin: "cyber", glow: true,
    description: "Industrial black panels, acid-green and hot-pink neon, futuristic rivets and warning stripes.",
    tags: ["cyber", "goth", "neon", "green", "industrial"], colors: ["black", "green", "pink"],
    bg: "#08080b", texture: "grid",
    text: "#e8ffe9", heading: "#b6ff2e", link: "#ff2fb9", linkHover: "#b6ff2e", muted: "#9cae9e",
    box: "#101016", border: "#b6ff2e", headerFrom: "#ff2fb9", headerTo: "#0f6b3d",
    accent: "#b6ff2e", accent2: "#ff2fb9", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 2, bannerTitle: "WELCOME TO THE MACHINE", bannerFont: "Impact, Charcoal, sans-serif",
    decorations: [deco("⚡", 93, 70, 26, "sparkle")],
  }),
  themePreset({
    id: "dark-academia", name: "Dark Academia", group: "goth", category: "vintage",
    variant: "cozy", skin: "cozy",
    description: "Old-book parchment panels, muted browns, serif type and candlelit library atmosphere.",
    tags: ["academia", "books", "parchment", "brown", "serif"], colors: ["brown", "cream", "burgundy"],
    bg: "#241d16", bgImage: "repeating-linear-gradient(115deg, rgba(200,170,120,0.05) 0 2px, transparent 2px 5px)", texture: "paper",
    text: "#f0e4cf", heading: "#e0c9a6", link: "#c9a227", linkHover: "#c97b63", muted: "#bfae94",
    box: "#2f271e", border: "#6b5a45", headerFrom: "#4a3b2a", headerTo: "#241d16",
    accent: "#a67c52", accent2: "#7d1f2b", font: "Palatino, 'Palatino Linotype', serif", headingFont: "Georgia, 'Times New Roman', serif",
    borderStyle: "double", shadow: true, bannerTitle: "the pursuit of knowledge", bannerFont: "Georgia, 'Times New Roman', serif",
  }),
  themePreset({
    id: "dark-web", name: "Dark Web Aesthetic", group: "goth", category: "cyber",
    variant: "terminal", skin: "matrix", glow: true,
    description: "Terminal windows, glitch accents, phosphor green text and a black command-line page.",
    tags: ["terminal", "glitch", "hacker", "green", "dark"], colors: ["black", "green", "pink"],
    bg: "#050607", bgImage: "repeating-linear-gradient(0deg, rgba(84,255,159,0.05) 0 1px, transparent 1px 3px)", texture: "scanlines",
    text: "#d8ffe1", heading: "#54ff9f", link: "#54ff9f", linkHover: "#ff2b6d", muted: "#8aa892",
    box: "#0a0f0c", border: "#1f6b3d", headerFrom: "#0d2b1a", headerTo: "#030504",
    accent: "#54ff9f", accent2: "#ff2b6d", font: "'Courier New', Courier, monospace", headingFont: "'Lucida Console', Monaco, monospace",
    bannerTitle: "> welcome_user", bannerFont: "'Lucida Console', Monaco, monospace",
  }),
  themePreset({
    id: "midnight-black", name: "Midnight Black", group: "goth", category: "dark",
    variant: "minimal", skin: "midnight",
    description: "Near-black surfaces, one silver accent and quiet luxury with almost no decoration.",
    tags: ["black", "minimal", "elegant", "night", "silver"], colors: ["black", "silver", "white"],
    bg: "#050506", texture: "stars",
    text: "#e6e6e6", heading: "#ffffff", link: "#b8c7d9", linkHover: "#d4af37", muted: "#9a9aa2",
    box: "#0d0d10", border: "#26262c", headerFrom: "#16161b", headerTo: "#050506",
    accent: "#8fa9c4", accent2: "#d4af37", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Palatino, 'Palatino Linotype', serif",
    radius: 4, bannerTitle: "after midnight",
  }),
  themePreset({
    id: "dark-purple", name: "Dark Purple", group: "goth", category: "dark",
    variant: "dreamy", skin: "midnight", glow: true,
    description: "Deep violet panels, luminous purple accents and a soft atmospheric glow.",
    tags: ["purple", "violet", "dark", "glow", "atmospheric"], colors: ["purple", "violet", "pink"],
    bg: "#0d0716", texture: "stars",
    text: "#e9e2f7", heading: "#d7c2ff", link: "#b794ff", linkHover: "#e879f9", muted: "#a99bc2",
    box: "#171024", border: "#3d2a5f", headerFrom: "#3b1d6e", headerTo: "#0d0716",
    accent: "#8b5cf6", accent2: "#e879f9", font: "Verdana, Geneva, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    radius: 8, borderWidth: 2, bannerTitle: "violet hour",
  }),

  /* --------------------------- Grunge and punk --------------------------- */
  themePreset({
    id: "grunge", name: "Grunge", group: "grunge", category: "grunge",
    variant: "grunge", skin: "grunge",
    description: "Worn paper, rough dashed borders, muted earth colours and photocopied texture.",
    tags: ["grunge", "distressed", "worn", "rough", "muted"], colors: ["brown", "grey", "burgundy"],
    bg: "#2b2721", bgImage: "repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.05) 0 1px, transparent 1px 4px)", texture: "noise",
    text: "#e8e0d1", heading: "#d8c9ad", link: "#c7a76a", linkHover: "#b56576", muted: "#b3a891",
    box: "#353028", border: "#5f5749", headerFrom: "#4a4338", headerTo: "#211e19",
    accent: "#9a7b4f", accent2: "#7d1f2b", font: "'Courier New', Courier, monospace", headingFont: "Impact, Charcoal, sans-serif",
    borderStyle: "dashed", shadow: true, bannerTitle: "STAY DIRTY", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "punk", name: "Punk", group: "grunge", category: "punk",
    variant: "collage", skin: "collage",
    description: "Collage panels, safety-pin stickers, bold type and a torn black-and-red flyer feel.",
    tags: ["punk", "collage", "sticker", "bold", "contrast"], colors: ["black", "red", "yellow"],
    bg: "#f2efe8", bgImage: "repeating-linear-gradient(45deg, rgba(0,0,0,0.06) 0 2px, transparent 2px 9px)", texture: "noise",
    text: "#0f0f0f", heading: "#d90429", link: "#0051d5", linkHover: "#ff2d95", muted: "#5c574f",
    box: "#ffffff", border: "#0f0f0f", headerFrom: "#0f0f0f", headerTo: "#d90429",
    accent: "#ffd400", accent2: "#ff2d95", font: "Impact, Charcoal, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 3, bannerTitle: "NO FUTURE", bannerFont: "Impact, Charcoal, sans-serif",
    decorations: [deco("⚡", 7, 16, 30, "sparkle"), deco("🧷", 91, 72, 26, "spin")],
  }),
  themePreset({
    id: "indie-sleaze", name: "Indie Sleaze", group: "grunge", category: "indie",
    variant: "grunge", skin: "grunge",
    description: "Grainy flash photography, messy layouts, mustard accents and 2007 warehouse-party energy.",
    tags: ["indie", "sleaze", "grainy", "messy", "2000s"], colors: ["brown", "yellow", "teal"],
    bg: "#1a1714", bgImage: "repeating-radial-gradient(circle at 40% 60%, rgba(255,255,255,0.06) 0 1px, transparent 1px 3px)", texture: "noise",
    text: "#ede4d6", heading: "#f2c14e", link: "#e07a5f", linkHover: "#6aaed6", muted: "#bdb29f",
    box: "#241f1a", border: "#4a3f33", headerFrom: "#3a3027", headerTo: "#171310",
    accent: "#e07a5f", accent2: "#6aaed6", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    shadow: true, bannerTitle: "flash photography", columns: 1,
  }),
  themePreset({
    id: "ripped-paper", name: "Ripped Paper", group: "grunge", category: "grunge",
    variant: "collage", skin: "collage",
    description: "Torn notebook edges, layered scraps, tape marks and a scrapbook of inside jokes.",
    tags: ["paper", "torn", "scrapbook", "tape", "layered"], colors: ["cream", "brown", "red"],
    bg: "#e9e2d3", bgImage: "repeating-linear-gradient(0deg, rgba(120,100,70,0.08) 0 1px, transparent 1px 24px)", texture: "paper",
    text: "#2a251e", heading: "#1f3a5f", link: "#7d1f2b", linkHover: "#b08968", muted: "#5f584c",
    box: "#fffaf0", border: "#8a7a63", headerFrom: "#c9b8a5", headerTo: "#f5efe2", headerText: "#2a251e",
    accent: "#b08968", accent2: "#d1495b", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    borderStyle: "dashed", bannerTitle: "notes & scraps", bannerFont: "'Brush Script MT', cursive",
    decorations: [deco("📎", 91, 22, 26, "float")],
  }),
  themePreset({
    id: "diy-collage", name: "DIY Collage", group: "grunge", category: "grunge",
    variant: "collage", skin: "collage",
    description: "Overlapping stickers, washi tape, cut-out letters and a handmade zine grid.",
    tags: ["collage", "diy", "stickers", "tape", "zine"], colors: ["yellow", "pink", "green", "blue"],
    bg: "#efe7d8", bgImage: "repeating-linear-gradient(90deg, rgba(255,209,102,0.18) 0 18px, rgba(239,71,111,0.14) 18px 36px)", texture: "paper",
    text: "#201c17", heading: "#d1495b", link: "#26547c", linkHover: "#06d6a0", muted: "#5c5449",
    box: "#fffdf8", border: "#3b372f", headerFrom: "#ffd166", headerTo: "#ef476f", headerText: "#201c17",
    accent: "#06d6a0", accent2: "#118ab2", font: "'Comic Sans MS', 'Comic Sans', cursive", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 2, bannerTitle: "cut & paste", bannerFont: "Impact, Charcoal, sans-serif",
    decorations: [deco("✂️", 6, 20, 28, "float"), deco("🖍️", 92, 66, 26, "spin")],
  }),
  themePreset({
    id: "underground-music", name: "Underground Music", group: "grunge", category: "music",
    variant: "grunge", skin: "grunge", columns: 1,
    description: "Gig-poster graphics, album-art panels, stencil type and harsh stage-light contrast.",
    tags: ["music", "gig", "poster", "underground", "album"], colors: ["black", "yellow", "orange"],
    bg: "#0a0a0a", bgImage: "repeating-linear-gradient(0deg, rgba(255,212,0,0.06) 0 2px, transparent 2px 10px)", texture: "noise",
    text: "#f2f0e6", heading: "#ffd400", link: "#ff4d00", linkHover: "#ffd400", muted: "#b3ac97",
    box: "#141414", border: "#ffd400", headerFrom: "#1a1a1a", headerTo: "#000000",
    accent: "#ff4d00", accent2: "#ffd400", font: "Impact, Charcoal, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 2, bannerTitle: "TONIGHT ONLY", bannerFont: "Impact, Charcoal, sans-serif",
  }),

  /* ------------------------ Cyber and futuristic ------------------------- */
  themePreset({
    id: "cyberpunk-neon", name: "Cyberpunk Neon", group: "cyber", category: "cyber",
    variant: "cyber", skin: "cyber", glow: true,
    description: "Futuristic gradients, neon outlines, dark panels and glowing cyan-magenta accents.",
    tags: ["cyberpunk", "neon", "cyan", "magenta", "futuristic"], colors: ["black", "cyan", "magenta"],
    bg: "#05070f", texture: "grid",
    text: "#e6f7ff", heading: "#00f0ff", link: "#ff2bd6", linkHover: "#00f0ff", muted: "#93aab8",
    box: "#0a1020", border: "#00f0ff", headerFrom: "#ff2bd6", headerTo: "#003b5c",
    accent: "#00f0ff", accent2: "#ff2bd6", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    bannerTitle: "NEON DISTRICT", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "cyber-glass", name: "Cyber Glass", group: "cyber", category: "cyber",
    variant: "glass", skin: "glass",
    description: "Translucent frosted panels, glass borders, soft blue shadows and luminous highlights.",
    tags: ["glass", "translucent", "frosted", "blue", "futuristic"], colors: ["blue", "white", "pink"],
    bg: "#0b1626", bgImage: "linear-gradient(140deg,#12314d 0%,#0b1626 55%,#2a0f3d 100%)", texture: "dots",
    text: "#eaf6ff", heading: "#ffffff", link: "#7fdbff", linkHover: "#ff7ad9", muted: "#a3bdd1",
    box: "rgba(255,255,255,0.14)", border: "#9ad9ff", headerFrom: "#1d4e6e", headerTo: "#0b1626",
    accent: "#7fdbff", accent2: "#ff7ad9", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Arial, Helvetica, sans-serif",
    radius: 14, shadow: true, bannerTitle: "through the glass",
  }),
  themePreset({
    id: "digital-glitch", name: "Digital Glitch", group: "cyber", category: "cyber",
    variant: "terminal", skin: "cyber", glow: true,
    description: "Glitch blocks, scanlines, chromatic cyan/magenta edges and a corrupted-signal header.",
    tags: ["glitch", "scanlines", "digital", "cyan", "magenta"], colors: ["black", "cyan", "magenta"],
    bg: "#0a0010", texture: "scanlines",
    text: "#f3eaff", heading: "#ffffff", link: "#00fff0", linkHover: "#ff00a0", muted: "#b3a3c4",
    box: "#140020", border: "#ff00a0", headerFrom: "#00fff0", headerTo: "#ff00a0", headerText: "#0a0010",
    accent: "#ff00a0", accent2: "#00fff0", font: "'Lucida Console', Monaco, monospace", headingFont: "Impact, Charcoal, sans-serif",
    bannerTitle: "ERR0R / SIGNAL", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "matrix-green", name: "Matrix Green", group: "cyber", category: "terminal",
    variant: "terminal", skin: "matrix",
    description: "Black terminal windows, phosphor-green type, code grids and falling-digital atmosphere.",
    tags: ["matrix", "green", "terminal", "code", "black"], colors: ["black", "green"],
    bg: "#010603", texture: "grid",
    text: "#b6ffc4", heading: "#42ff6b", link: "#42ff6b", linkHover: "#b6ffc4", muted: "#7fae8a",
    box: "#041008", border: "#1f8a3b", headerFrom: "#063d1b", headerTo: "#010603",
    accent: "#42ff6b", accent2: "#b6ffc4", font: "'Lucida Console', Monaco, monospace", headingFont: "'Courier New', Courier, monospace",
    bannerTitle: "follow the white rabbit", bannerFont: "'Courier New', Courier, monospace",
  }),
  themePreset({
    id: "neon-blue", name: "Neon Blue", group: "cyber", category: "cyber",
    variant: "cyber", skin: "midnight", glow: true,
    description: "Dark navy panels, electric-blue glow and crisp luminous borders everywhere.",
    tags: ["neon", "blue", "navy", "glow", "electric"], colors: ["navy", "blue", "cyan"],
    bg: "#050b1f", texture: "grid",
    text: "#e6f0ff", heading: "#7fd7ff", link: "#4da3ff", linkHover: "#8affff", muted: "#93a9c6",
    box: "#0a1533", border: "#1e5fbf", headerFrom: "#0b4fbf", headerTo: "#06122e",
    accent: "#4da3ff", accent2: "#8affff", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    bannerTitle: "electric blue", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "futuristic-chrome", name: "Futuristic Chrome", group: "cyber", category: "chrome",
    variant: "chrome", skin: "chrome",
    description: "Metallic panels, reflective gradients, glassy buttons and clean sci-fi controls.",
    tags: ["chrome", "futuristic", "metal", "silver", "tech"], colors: ["silver", "white", "blue"],
    bg: "#d7dde4", bgImage: "linear-gradient(155deg,#ffffff 0%,#c3ccd6 42%,#eef3f8 52%,#96a3b1 100%)",
    text: "#10151b", heading: "#0b1620", link: "#0066cc", linkHover: "#536dfe", muted: "#4f5b67",
    box: "#f2f6fa", border: "#ffffff", headerFrom: "#ffffff", headerTo: "#8b98a5", headerText: "#0b1620",
    accent: "#536dfe", accent2: "#00c2ff", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Arial, Helvetica, sans-serif",
    radius: 6, shadow: true, bannerTitle: "FUTURE / PERFECT",
  }),

  /* ------------------------- Cute and pastel ----------------------------- */
  themePreset({
    id: "soft-pastel", name: "Soft Pastel", group: "cute", category: "pastel",
    variant: "pastel", skin: "pastel",
    description: "Pastel pink, baby blue and lavender, rounded panels and the gentlest of shadows.",
    tags: ["pastel", "pink", "blue", "lavender", "soft"], colors: ["pink", "blue", "lavender"],
    bg: "#fdf2f8", bgImage: "linear-gradient(140deg,#ffe9f3,#eaf2ff 55%,#f3ebff)", texture: "stars",
    text: "#4a3a52", heading: "#6d4aa8", link: "#b03a5b", linkHover: "#6d4aa8", muted: "#86758f",
    box: "#ffffff", border: "#e8d5ec", headerFrom: "#f7c6d9", headerTo: "#c9d8f7", headerText: "#4a3a52",
    accent: "#b8a1e3", accent2: "#f7a8c4", font: "Verdana, Geneva, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    radius: 14, shadow: true, bannerTitle: "soft days",
  }),
  themePreset({
    id: "dreamy-purple", name: "Dreamy Purple", group: "cute", category: "dreamy",
    variant: "dreamy", skin: "dreamy",
    description: "Lavender gradients, tiny stars, soft glows and a floating dreamscape mood.",
    tags: ["dreamy", "purple", "lavender", "stars", "glow"], colors: ["purple", "lavender", "pink"],
    bg: "#efe6ff", bgImage: "linear-gradient(160deg,#f7f0ff,#e5d4ff 55%,#ffe9f7)", texture: "stars",
    text: "#3f2c5c", heading: "#5b2f91", link: "#7c3aed", linkHover: "#b03a8f", muted: "#786a91",
    box: "#fbf7ff", border: "#d6c2f0", headerFrom: "#c9a7f5", headerTo: "#eadaff", headerText: "#3f2c5c",
    accent: "#b388eb", accent2: "#f5b8e8", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    radius: 18, shadow: true, bannerTitle: "in a lavender haze", effects: { glitterText: true },
    decorations: [deco("✨", 8, 14, 26, "sparkle"), deco("🌙", 92, 68, 28, "float")],
  }),
  themePreset({
    id: "sakura", name: "Sakura", group: "cute", category: "pink",
    variant: "pastel", skin: "sakura",
    description: "Cherry-blossom pinks, delicate petal patterns, soft rounded frames and spring light.",
    tags: ["sakura", "cherry blossom", "pink", "floral", "spring"], colors: ["pink", "white", "green"],
    bg: "#fff2f6", bgImage: "radial-gradient(rgba(255,183,208,0.35) 2px, transparent 2px)", texture: "none",
    text: "#4a2233", heading: "#a32653", link: "#c92a5e", linkHover: "#5c7a3f", muted: "#8a6474",
    box: "#fffafc", border: "#f2b8cc", headerFrom: "#f7a8c4", headerTo: "#ffe0eb", headerText: "#5b2139",
    accent: "#e56b9a", accent2: "#7fb069", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    radius: 16, shadow: true, bannerTitle: "under the cherry blossoms", bannerFont: "'Brush Script MT', cursive",
    decorations: [deco("🌸", 7, 20, 30, "float"), deco("🌸", 90, 70, 24, "float")],
  }),
  themePreset({
    id: "cloud-white", name: "Cloud White", group: "cute", category: "pastel",
    variant: "glass", skin: "glass",
    description: "Airy white translucent panels, soft blue shadows and drifting cloud shapes.",
    tags: ["cloud", "white", "airy", "blue", "soft"], colors: ["white", "blue"],
    bg: "#f7fbff", bgImage: "linear-gradient(180deg,#ffffff,#eaf5ff 70%,#f7fbff)", texture: "dots",
    text: "#33424f", heading: "#2f6a8f", link: "#1d5fbf", linkHover: "#4a90b8", muted: "#6d7f8d",
    box: "#ffffff", border: "#d9e8f5", headerFrom: "#e8f4ff", headerTo: "#ffffff", headerText: "#2f4a5f",
    accent: "#8ecae6", accent2: "#bde0fe", font: "Arial, Helvetica, sans-serif", headingFont: "Verdana, Geneva, sans-serif",
    radius: 18, shadow: true, bannerTitle: "head in the clouds",
    decorations: [deco("☁️", 10, 18, 34, "float")],
  }),
  themePreset({
    id: "aurora", name: "Aurora", group: "dreamy", category: "nature",
    variant: "dreamy", skin: "midnight", glow: true,
    description: "Northern-lights teal and violet gradients, starfields and luminous atmospheric panels.",
    tags: ["aurora", "northern lights", "teal", "purple", "stars"], colors: ["teal", "purple", "green"],
    bg: "#06121a", bgImage: "linear-gradient(160deg,#0f8a7a 0%,#134e6f 45%,#4c1d95 100%)", overlay: 20, texture: "stars",
    text: "#e6fff9", heading: "#7dffd4", link: "#a78bfa", linkHover: "#5eead4", muted: "#a4c6c4",
    box: "#0a1b26", border: "#2a6f6a", headerFrom: "#0f8a7a", headerTo: "#4c1d95",
    accent: "#5eead4", accent2: "#c084fc", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    bannerTitle: "aurora borealis",
  }),
  themePreset({
    id: "fairycore", name: "Fairycore", group: "dreamy", category: "kawaii",
    variant: "nature", skin: "nature",
    description: "Mossy greens, flower-petal pinks, sparkles and a woodland-garden panel style.",
    tags: ["fairycore", "garden", "floral", "sparkles", "green"], colors: ["green", "pink", "cream"],
    bg: "#f3f7ea", bgImage: "radial-gradient(rgba(180,210,140,0.35) 2px, transparent 2px)", texture: "dots",
    text: "#33422f", heading: "#5e7f43", link: "#9c4a5d", linkHover: "#7d6499", muted: "#6f7a63",
    box: "#fffdf6", border: "#cfe0b8", headerFrom: "#a8c686", headerTo: "#f4e4c1", headerText: "#33422f",
    accent: "#e8a0bf", accent2: "#9f86c0", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    radius: 20, shadow: true, bannerTitle: "welcome to my garden", bannerFont: "'Brush Script MT', cursive",
    decorations: [deco("🧚", 8, 24, 30, "float"), deco("✨", 90, 14, 24, "sparkle")],
  }),
  themePreset({
    id: "coquette", name: "Coquette", group: "cute", category: "romantic",
    variant: "romantic", skin: "romantic",
    description: "Ribbons, bows, lace-like frames and the softest ballet-pink palette.",
    tags: ["coquette", "bows", "ribbons", "lace", "pink"], colors: ["pink", "cream", "red"],
    bg: "#fff4f4", bgImage: "repeating-linear-gradient(45deg, rgba(240,201,207,0.22) 0 10px, transparent 10px 20px)", texture: "dots",
    text: "#4a2530", heading: "#a3303e", link: "#b03a4c", linkHover: "#8f5f6b", muted: "#8a616b",
    box: "#fffaf9", border: "#f0c9cf", headerFrom: "#f7d6d9", headerTo: "#fff1f1", headerText: "#7a2b3a",
    accent: "#e5989b", accent2: "#b5838d", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    radius: 18, shadow: true, bannerTitle: "with love, always", bannerFont: "'Brush Script MT', cursive",
    effects: { fallingHearts: true }, decorations: [deco("🎀", 91, 18, 28, "float")],
  }),
  themePreset({
    id: "angelcore", name: "Angelcore", group: "dreamy", category: "dreamy",
    variant: "glass", skin: "glass",
    description: "Cloud whites, star clusters, pearly gradients and delicate angel-wing trim.",
    tags: ["angel", "clouds", "stars", "white", "pearl"], colors: ["white", "blue", "pink"],
    bg: "#fbfcff", bgImage: "linear-gradient(180deg,#ffffff,#eef4ff 60%,#fdf2ff)", texture: "stars",
    text: "#3b4a63", heading: "#566b92", link: "#4f6b9e", linkHover: "#8f5f9e", muted: "#74839a",
    box: "#ffffff", border: "#e3eaf7", headerFrom: "#dfe9ff", headerTo: "#ffffff", headerText: "#43536e",
    accent: "#c3d6f7", accent2: "#f7d6e0", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    radius: 20, shadow: true, bannerTitle: "angelic", bannerFont: "'Brush Script MT', cursive",
    decorations: [deco("☁️", 7, 16, 32, "float"), deco("✨", 91, 72, 24, "sparkle")],
  }),
  themePreset({
    id: "kawaii-internet", name: "Kawaii Internet", group: "cute", category: "kawaii",
    variant: "scene", skin: "pastel",
    description: "Cute icons, pastel stickers, strawberry motifs and nostalgic web graphics.",
    tags: ["kawaii", "cute", "stickers", "pastel", "strawberry"], colors: ["pink", "blue", "yellow", "green"],
    bg: "#fff6fb", bgImage: "radial-gradient(rgba(255,158,196,0.28) 2px, transparent 2px)", texture: "dots",
    text: "#4a2a3f", heading: "#d61f76", link: "#3567cc", linkHover: "#c2185b", muted: "#866a7b",
    box: "#ffffff", border: "#ffc2dd", headerFrom: "#ff9ec4", headerTo: "#a5d8ff", headerText: "#4a2a3f",
    accent: "#ffd166", accent2: "#b8f2b0", font: "'Comic Sans MS', 'Comic Sans', cursive", headingFont: "'Comic Sans MS', 'Comic Sans', cursive",
    radius: 16, borderWidth: 2, shadow: true, bannerTitle: "☆ kawaii zone ☆",
    decorations: [deco("🍓", 7, 22, 28, "float"), deco("🌈", 91, 66, 28, "sparkle")],
  }),

  /* ---------------------- Nature and atmospheric ------------------------- */
  themePreset({
    id: "ocean-blue", name: "Ocean Blue", group: "nature", category: "nature",
    variant: "nature", skin: "ocean", glow: true,
    description: "Deep-sea gradients, wave-like dividers, aqua glow and calm blue panels.",
    tags: ["ocean", "blue", "water", "waves", "calm"], colors: ["blue", "teal", "navy"],
    bg: "#062a3a", bgImage: "linear-gradient(180deg,#0a6f8f 0%,#063b53 55%,#041a24 100%)", texture: "dots",
    text: "#e6fbff", heading: "#9be7ff", link: "#67e8f9", linkHover: "#99f6e4", muted: "#9dc4cf",
    box: "#08384b", border: "#1b6f8a", headerFrom: "#0a6f8f", headerTo: "#031a24",
    accent: "#38bdf8", accent2: "#99f6e4", font: "Verdana, Geneva, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    bannerTitle: "deep blue",
  }),
  themePreset({
    id: "forest-green", name: "Forest Green", group: "nature", category: "nature",
    variant: "nature", skin: "nature",
    description: "Mossy forest colours, leaf details, bark-like texture and warm earthy highlights.",
    tags: ["forest", "green", "leaves", "earthy", "woodland"], colors: ["green", "brown", "gold"],
    bg: "#122417", bgImage: "repeating-linear-gradient(115deg, rgba(124,179,66,0.09) 0 3px, transparent 3px 9px)", texture: "noise",
    text: "#e8f2e4", heading: "#c8e6a0", link: "#a3d977", linkHover: "#d4af37", muted: "#a8bda3",
    box: "#1a3320", border: "#3f6b45", headerFrom: "#2f5d3a", headerTo: "#0b1a0f",
    accent: "#7cb342", accent2: "#d4af37", font: "Georgia, 'Times New Roman', serif", headingFont: "Palatino, 'Palatino Linotype', serif",
    bannerTitle: "into the woods", decorations: [deco("🌿", 7, 18, 28, "float")],
  }),
  themePreset({
    id: "sunset", name: "Sunset", group: "nature", category: "nature",
    variant: "vapor", skin: "sunset",
    description: "Orange, pink and violet sunset gradients, silhouetted palms and warm glowing panels.",
    tags: ["sunset", "orange", "pink", "purple", "gradient"], colors: ["orange", "pink", "purple"],
    bg: "#2a0f2e", bgImage: "linear-gradient(180deg,#ff8c42 0%,#ff5d8f 45%,#7b2cbf 100%)", overlay: 16, texture: "grid",
    text: "#fff3e8", heading: "#ffd6a5", link: "#ff8fab", linkHover: "#ffb703", muted: "#e0b8c8",
    box: "#3a1436", border: "#b23a48", headerFrom: "#b23a48", headerTo: "#4c1d95",
    accent: "#ffb703", accent2: "#ff5d8f", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    bannerTitle: "sunset boulevard", bannerFont: "Impact, Charcoal, sans-serif", glow: true,
  }),
  themePreset({
    id: "cozy-cafe", name: "Cozy Café", group: "nature", category: "vintage",
    variant: "cozy", skin: "cozy",
    description: "Warm browns, cream paper panels, coffee-ring texture and unhurried serif type.",
    tags: ["cafe", "cozy", "brown", "cream", "paper"], colors: ["brown", "cream", "red"],
    bg: "#f4ead9", bgImage: "repeating-linear-gradient(115deg, rgba(120,90,60,0.055) 0 2px, transparent 2px 6px)", texture: "paper",
    text: "#3b2a1e", heading: "#6f4e37", link: "#8a5a3b", linkHover: "#b56576", muted: "#6f5c4b",
    box: "#fffaf1", border: "#c9a67e", headerFrom: "#a9744f", headerTo: "#6f4e37", headerText: "#fff7ec",
    accent: "#b08968", accent2: "#7f5539", font: "Georgia, 'Times New Roman', serif", headingFont: "'Brush Script MT', cursive",
    radius: 10, shadow: true, bannerTitle: "coffee & rain", bannerFont: "'Brush Script MT', cursive",
  }),
  themePreset({
    id: "rainy-night", name: "Rainy Night", group: "nature", category: "nature",
    variant: "glass", skin: "midnight",
    description: "Dark blue rain, wet-street reflections, streaked glass panels and quiet neon.",
    tags: ["rain", "night", "blue", "glass", "moody"], colors: ["navy", "blue", "grey"],
    bg: "#081420", bgImage: "repeating-linear-gradient(105deg, rgba(125,211,252,0.12) 0 1px, transparent 1px 7px)", texture: "scanlines",
    text: "#dbeafe", heading: "#bfdbfe", link: "#7dd3fc", linkHover: "#94a3b8", muted: "#93a9bd",
    box: "#0d1e2e", border: "#1e3a5f", headerFrom: "#1e3a5f", headerTo: "#06101a",
    accent: "#38bdf8", accent2: "#94a3b8", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    radius: 8, bannerTitle: "it's raining again",
  }),
  themePreset({
    id: "moonlight", name: "Moonlight", group: "nature", category: "dark",
    variant: "dreamy", skin: "midnight",
    description: "Midnight blue, silver accents, a crescent moon and a sky full of quiet stars.",
    tags: ["moon", "night", "silver", "stars", "midnight"], colors: ["navy", "silver", "blue"],
    bg: "#070b1a", texture: "stars",
    text: "#e8eeff", heading: "#ffffff", link: "#cbd5ff", linkHover: "#8fb8ff", muted: "#9aa5c4",
    box: "#0c1226", border: "#2a3560", headerFrom: "#1b2550", headerTo: "#050814",
    accent: "#c0c0c0", accent2: "#8fb8ff", font: "Georgia, 'Times New Roman', serif", headingFont: "Palatino, 'Palatino Linotype', serif",
    radius: 8, bannerTitle: "moonlit",
    decorations: [deco("🌙", 92, 18, 30, "float"), deco("⭐", 8, 66, 22, "sparkle")],
  }),
  themePreset({
    id: "cherry-red", name: "Cherry Red", group: "nature", category: "romantic",
    variant: "classic", skin: "romantic",
    description: "Bold cherry-red accents, coordinated borders, glossy white panels and fruit motifs.",
    tags: ["cherry", "red", "romantic", "glossy", "fruit"], colors: ["red", "white", "black"],
    bg: "#fff3f3", bgImage: "radial-gradient(rgba(217,4,41,0.16) 2px, transparent 2px)", texture: "dots",
    text: "#2d0b0b", heading: "#b3001b", link: "#d90429", linkHover: "#7a0010", muted: "#6b4a4a",
    box: "#fffafa", border: "#ef233c", headerFrom: "#d90429", headerTo: "#7a0010",
    accent: "#ef233c", accent2: "#2d0b0b", font: "Verdana, Geneva, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    radius: 8, borderWidth: 2, shadow: true, bannerTitle: "cherry lips",
    decorations: [deco("🍒", 91, 20, 28, "float")],
  }),

  /* ------------------------ Minimal and custom --------------------------- */
  themePreset({
    id: "minimal-modern", name: "Minimal Modern", group: "minimal", category: "minimal",
    variant: "minimal", skin: "mono",
    description: "Clean white space, restrained type, hairline borders and one blue accent.",
    tags: ["minimal", "modern", "clean", "white", "simple"], colors: ["white", "blue", "grey"],
    bg: "#f7f7f5", text: "#1c1c1c", heading: "#111111", link: "#2563eb", linkHover: "#1d4ed8", muted: "#6b6b6b",
    box: "#ffffff", border: "#e2e2de", headerFrom: "#111111", headerTo: "#333333",
    accent: "#2563eb", accent2: "#9ca3af", font: "Arial, Helvetica, sans-serif", headingFont: "Arial, Helvetica, sans-serif",
    radius: 2, borderWidth: 1, bannerTitle: "less, but better", bannerAlign: "left",
  }),
  themePreset({
    id: "midnight-blue", name: "Midnight Blue", group: "minimal", category: "dark",
    variant: "minimal", skin: "midnight",
    description: "Navy panels, cool blue highlights, elegant thin borders and a star-dusted night sky.",
    tags: ["navy", "blue", "elegant", "night", "thin"], colors: ["navy", "blue", "silver"],
    bg: "#071226", texture: "stars",
    text: "#e7eefc", heading: "#ffffff", link: "#8ab4ff", linkHover: "#c0c0c0", muted: "#93a3bf",
    box: "#0c1c36", border: "#1e3a5f", headerFrom: "#12305c", headerTo: "#071226",
    accent: "#5b8def", accent2: "#c0c0c0", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Georgia, 'Times New Roman', serif",
    radius: 6, bannerTitle: "midnight blue",
  }),
  themePreset({
    id: "retro-pink", name: "Retro Pink", group: "minimal", category: "pink",
    variant: "chrome", skin: "glitter",
    description: "Glossy hot-pink early-web buttons, soft pink panels and nostalgic shine.",
    tags: ["pink", "retro", "glossy", "buttons", "early web"], colors: ["pink", "purple", "white"],
    bg: "#ffeaf4", bgImage: "linear-gradient(160deg,#ffffff,#ffd6ea 50%,#ffeaf4)", texture: "dots",
    text: "#3f1030", heading: "#b3125f", link: "#cc0070", linkHover: "#6d28d9", muted: "#8a5c78",
    box: "#fff8fc", border: "#ff9ecf", headerFrom: "#ff5fa2", headerTo: "#ffc2e2", headerText: "#3f1030",
    accent: "#ffb3d9", accent2: "#7c3aed", font: "Verdana, Geneva, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    radius: 10, shadow: true, bannerTitle: "~*~ pink obsession ~*~", effects: { glitterText: true },
  }),
  themePreset({
    id: "black-and-white", name: "Black and White", group: "minimal", category: "dark",
    variant: "mono", skin: "mono",
    description: "Stark monochrome panels, grayscale pictures and heavy black-and-white typography.",
    tags: ["black", "white", "monochrome", "grayscale", "contrast"], colors: ["black", "white", "grey"],
    bg: "#111111", texture: "noise",
    text: "#fafafa", heading: "#ffffff", link: "#ffffff", linkHover: "#a3a3a3", muted: "#a3a3a3",
    box: "#1c1c1c", border: "#ffffff", headerFrom: "#ffffff", headerTo: "#d4d4d4", headerText: "#111111",
    accent: "#ffffff", accent2: "#a3a3a3", font: "Arial, Helvetica, sans-serif", headingFont: "Impact, Charcoal, sans-serif",
    borderWidth: 2, bannerTitle: "BLACK / WHITE", bannerFont: "Impact, Charcoal, sans-serif",
  }),
  themePreset({
    id: "custom-color-studio", name: "Custom Color Studio", group: "minimal", category: "minimal",
    variant: "pastel", skin: "pastel",
    description: "A neutral, coordinated canvas made to be recoloured: change the accents and make it yours.",
    tags: ["custom", "studio", "palette", "colorful", "starter"], colors: ["purple", "pink", "blue"],
    bg: "#f4f1fb", bgImage: "linear-gradient(160deg,#fbf9ff,#efe9fb 60%,#fdf2fb)", texture: "dots",
    text: "#241f35", heading: "#4c3a8f", link: "#6d4aff", linkHover: "#ff6b9d", muted: "#6f6688",
    box: "#ffffff", border: "#cdc3ec", headerFrom: "#6d4aff", headerTo: "#b39dff",
    accent: "#ff6b9d", accent2: "#38bdf8", font: "'Trebuchet MS', Helvetica, sans-serif", headingFont: "Verdana, Geneva, sans-serif",
    radius: 12, shadow: true, bannerTitle: "make it yours",
  }),
  themePreset({
    id: "blank-canvas", name: "Blank Canvas", group: "minimal", category: "minimal",
    variant: "minimal", skin: "mono",
    description: "A clean white starting point with simple type and quiet borders — build your own from here.",
    tags: ["blank", "canvas", "starter", "simple", "white"], colors: ["white", "black", "grey"],
    bg: "#ffffff", text: "#1c1c1c", heading: "#1c1c1c", link: "#1c1c1c", linkHover: "#6b6b6b", muted: "#6b6b6b",
    box: "#ffffff", border: "#d4d4d4", headerFrom: "#1c1c1c", headerTo: "#1c1c1c",
    accent: "#1c1c1c", accent2: "#6b6b6b", font: "Arial, Helvetica, sans-serif", headingFont: "Arial, Helvetica, sans-serif",
    borderWidth: 1, bannerTitle: "", bannerHeight: 90,
  }),
];

export const PRESETS: Preset[] = [...BASE_PRESETS, ...NEW_PROFILE_PRESETS];

/* ------------------------------------------------------------------ */
/*  Theme catalogue search (instant, in memory, ranked)                 */
/* ------------------------------------------------------------------ */

const GROUP_LABEL_BY_PRESET = (preset: Preset) =>
  THEME_GROUP_LABELS[presetGroup(preset)];

/** Every searchable word for one preset, lowercased once. */
function presetHaystack(preset: Preset): string[] {
  return [
    preset.name,
    preset.description,
    preset.category,
    GROUP_LABEL_BY_PRESET(preset),
    ...preset.tags,
    ...preset.keywords,
    preset.patch.design?.variant ?? "",
    preset.patch.musicPlayer?.skin ?? "",
  ]
    .join(" ")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/**
 * Ranked, instant catalogue search.
 *
 * All words in the query must match somewhere (so "black red" does not return
 * a black theme that has nothing to do with red), exact names outrank partial
 * matches, and group filtering is applied before ranking. It runs over the
 * in-memory catalogue, so typing never causes a database request.
 */
export function searchPresets(
  term: string,
  group: ThemeGroup | "all" = "all",
): Preset[] {
  const needle = term.trim().toLowerCase().replace(/\s+/g, " ");
  const pool = PRESETS.filter((preset) =>
    group === "all" ? true : presetGroup(preset) === group,
  );
  if (!needle) return pool;
  // "black and red" must search for black + red, not the word "and" that
  // almost every description contains
  const STOPWORDS = new Set([
    "a", "an", "and", "the", "of", "to", "in", "on", "for", "with", "my", "me", "is", "it",
  ]);
  const words = needle.split(" ").filter(Boolean);
  const meaningful = words.filter((word) => !STOPWORDS.has(word));
  // a query made only of filler words describes nothing: show the empty state
  // instead of pretending that every description is a match
  if (!meaningful.length) return [];
  const tokens = meaningful;

  const ranked: { preset: Preset; score: number; order: number }[] = [];
  pool.forEach((preset, order) => {
    const name = preset.name.toLowerCase();
    const description = preset.description.toLowerCase();
    const tags = preset.tags.map((tag) => tag.toLowerCase());
    const keywords = preset.keywords.map((word) => word.toLowerCase());
    const category = preset.category.toLowerCase();
    const groupLabel = GROUP_LABEL_BY_PRESET(preset).toLowerCase();
    const haystack = presetHaystack(preset);
    let score = 0;
    for (const token of tokens) {
      let tokenScore = 0;
      if (name === token) tokenScore += 1000;
      else if (name.startsWith(token)) tokenScore += 500;
      else if (name.includes(token)) tokenScore += 320;
      if (new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(name))
        tokenScore += 160;
      // a word in the name that starts with the query beats a longer, less
      // related word that merely happens to share the first letters
      const closestNameWord = name
        .split(/[^a-z0-9]+/)
        .filter((word) => word.startsWith(token))
        .sort((a, b) => a.length - b.length)[0];
      if (closestNameWord) {
        tokenScore += Math.max(10, 70 - (closestNameWord.length - token.length) * 10);
      }
      if (keywords.some((word) => word === token)) tokenScore += 140;
      else if (keywords.some((word) => word.includes(token))) tokenScore += 90;
      if (tags.some((tag) => tag === token)) tokenScore += 120;
      else if (tags.some((tag) => tag.includes(token))) tokenScore += 80;
      if (category === token) tokenScore += 100;
      if (groupLabel.includes(token)) tokenScore += 60;
      if (description.includes(token)) tokenScore += 35;
      if (!tokenScore && haystack.some((word) => word.startsWith(token))) tokenScore += 25;
      // one token with no match means the whole preset is not relevant
      if (!tokenScore) return;
      score += tokenScore;
    }
    ranked.push({ preset, score, order });
  });

  return ranked
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((entry) => entry.preset);
}

/** The short "did you mean" list shown under the search field. */
export function suggestPresets(term: string, limit = 5): Preset[] {
  if (!term.trim()) return [];
  return searchPresets(term).slice(0, limit);
}

export function presetById(id: string): Preset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}

/**
 * Themes that share a group, category, words or colours with this one.
 * Used by the gallery's "you might also like" row.
 */
export function relatedPresets(preset: Preset, limit = 4): Preset[] {
  const tags = new Set([...preset.tags, ...preset.keywords].map((word) => word.toLowerCase()));
  return PRESETS.filter((other) => other.id !== preset.id)
    .map((other) => {
      let score = 0;
      if (presetGroup(other) === presetGroup(preset)) score += 8;
      if (other.category === preset.category) score += 3;
      if (other.patch.design?.variant === preset.patch.design?.variant) score += 2;
      for (const word of [...other.tags, ...other.keywords]) {
        if (tags.has(word.toLowerCase())) score += 2;
      }
      return { other, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.other.name.localeCompare(b.other.name))
    .slice(0, limit)
    .map((entry) => entry.other);
}

export const THEME_GROUP_OPTIONS: { id: ThemeGroup | "all"; label: string }[] = [
  { id: "all", label: THEME_GROUP_LABELS.all },
  ...THEME_GROUPS.map((group) => ({
    id: group,
    label: THEME_GROUP_LABELS[group],
  })),
];

/**
 * Apply a catalogue theme on top of a member's current settings without
 * touching their content. Pictures, the banner words, custom HTML/CSS, the
 * player label and their layout switches stay exactly as they were.
 */
export function applyPresetSettings(
  base: ThemeSettings,
  preset: Preset,
): ThemeSettings {
  const next = mergeSettings(defaultSettings(), preset.patch);
  // the member's own picture always wins; a theme's texture is only used as a
  // starting point when they have not chosen one. When the picture survives,
  // so do the size and position they chose for it.
  const keepsPicture = Boolean(base.background.imageUrl);
  return normalizeSettings({
    ...next,
    background: {
      ...next.background,
      imageUrl:
        base.background.imageUrl ||
        (preset.patch.background?.imageUrl as string | undefined) ||
        "",
      ...(keepsPicture
        ? {
            size: base.background.size,
            width: base.background.width,
            height: base.background.height,
            posX: base.background.posX,
            posY: base.background.posY,
          }
        : {}),
    },
    banner: {
      ...next.banner,
      imageUrl:
        base.banner.imageUrl ||
        (preset.patch.banner?.imageUrl as string | undefined) ||
        "",
      title: base.banner.title || next.banner.title,
    },
    layout: {
      ...next.layout,
      // the member's own arrangement is content, not decoration: a new theme
      // changes the shape of the boxes but never the order of their sections
      order: base.layout.order,
      showContactBox: base.layout.showContactBox,
      showMoodEmoticon: base.layout.showMoodEmoticon,
      // sizes a member dragged are their own work: a new theme changes the
      // furniture around the boxes, never the proportions they chose
      sizes: base.layout.sizes,
    },
    musicPlayer: {
      ...next.musicPlayer,
      label: base.musicPlayer.label || next.musicPlayer.label,
      controls: base.musicPlayer.controls,
    },
    // decorations a member added are content, not theme furniture: a theme
    // only supplies its own when the profile has none yet
    decorations: base.decorations.length
      ? base.decorations
      : ((preset.patch.decorations as Decoration[] | undefined) ?? []),
    advancedCss: base.advancedCss,
    customHtml: base.customHtml,
    design: { ...next.design, presetId: preset.id },
  });
}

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

/** A picture shipped with the site itself: `/logo.svg`, `/themes/art/vinyl.jpg`. */
const SITE_PICTURE =
  /^\/(?:[A-Za-z0-9._~%+-]+\/)*[A-Za-z0-9._~%+-]+\.(png|jpe?g|gif|webp|avif|svg|bmp)(\?[A-Za-z0-9=&._~%+-]*)?$/i;

export function safeImageUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 600);
  if (!trimmed) return "";
  // the official layouts' artwork and the site logo are served by this app, so
  // their references are root-relative paths rather than absolute URLs. They
  // are still the only kind of relative value accepted: no `//host`, no `..`.
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.includes("..")) return "";
    return SITE_PICTURE.test(trimmed) ? trimmed : "";
  }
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

/**
 * The nine-way legacy labels, as the two 0–100 sliders. Anything unrecognised
 * falls back to the top left, which is what the stylesheet used to do with a
 * position it did not accept.
 */
export function backgroundPercents(position: unknown): { x: number; y: number } {
  const [across = "", down = ""] = String(position ?? "")
    .trim()
    .toLowerCase()
    .split(/\s+/);
  const xs: Record<string, number> = { left: 0, center: 50, right: 100 };
  const ys: Record<string, number> = { top: 0, center: 50, bottom: 100 };
  return { x: xs[across] ?? 0, y: ys[down] ?? 0 };
}

/** A finite number inside a range, or the fallback when it is not one. */
function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/**
 * The `background-size` for the saved display mode. `custom` uses the member's
 * two percentages — anything over 100% spills past the page edges and is
 * clipped there, which is how the picture can be zoomed in without pushing the
 * layout around or adding a scrollbar.
 */
function backgroundSizeCss(background: ThemeSettings["background"]): string {
  if (background.size !== "custom") return background.size;
  const width = clampNumber(background.width, 10, 300, 100);
  const height = clampNumber(background.height, 10, 300, 100);
  return `${width}% ${height}%`;
}

/** The fine positioning sliders, falling back to the old nine-way label. */
function backgroundPositionCss(background: ThemeSettings["background"]): string {
  const legacy = backgroundPercents(background.position);
  const x = clampNumber(background.posX, 0, 100, legacy.x);
  const y = clampNumber(background.posY, 0, 100, legacy.y);
  return `${x}% ${y}%`;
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

/** Black or white, whichever stays readable on a solid colour. */
function inkOn(value: string): string {
  const hex = safeColor(value, "#000000");
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return "#ffffff";
  const full =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const channel = (start: number) => {
    const c = parseInt(full.slice(start, start + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  return luminance > 0.42 ? "#101010" : "#ffffff";
}

/** `#rgb`/`#rrggbb` to rgba(), so translucent panels work in every browser. */
function fade(value: string, alpha: number): string {
  const hex = safeColor(value, "#000000");
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return hex;
  const full =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const r = parseInt(full.slice(1, 3), 16);
  const g = parseInt(full.slice(3, 5), 16);
  const b = parseInt(full.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.min(1, Math.max(0, alpha)).toFixed(2)})`;
}

/**
 * The complete look of one profile.
 *
 * Every rule is scoped to `.ms-profile`, so a member's theme can never leak
 * into the shared site chrome. The `design.variant` chooses a whole design
 * language — panels, tabs, picture frame, headings, player detailing — while
 * the saved palette/fonts/pictures fill it in. That is what stops themes from
 * being "a different background colour": choosing Gothic also changes the
 * box borders, the tab strip and every button in the music player.
 */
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
  const variant = (THEME_VARIANTS as readonly string[]).includes(s.design.variant)
    ? s.design.variant
    : "classic";
  const texture = (THEME_TEXTURES as readonly string[]).includes(s.design.texture)
    ? s.design.texture
    : "none";

  const text = safeColor(s.colors.text, "#000");
  const headingColor = safeColor(s.colors.heading, "#003366");
  const link = safeColor(s.colors.link, "#003399");
  const linkHover = safeColor(s.colors.linkHover, "#cc0000");
  const muted = safeColor(s.colors.muted, "#666");
  const boxBg = safeColor(s.colors.boxBg, "#fff");
  const border = safeColor(s.colors.boxBorder, "#6699cc");
  const headerFrom = safeColor(s.colors.headerFrom, "#003366");
  const headerTo = safeColor(s.colors.headerTo, "#4a7fb5");
  const headerText = safeColor(s.colors.headerText, "#fff");
  const accent = safeColor(s.colors.accent, headerFrom);
  const accent2 = safeColor(s.colors.accent2, link);
  const radiusNum = Math.min(40, Math.max(0, Math.round(Number(s.boxes.radius) || 0)));
  const radius = `${radiusNum}px`;
  const borderWidth = px(s.boxes.borderWidth, 0, 8, 1);
  const shadow = s.boxes.shadow
    ? "box-shadow: 3px 3px 0 rgba(0,0,0,0.18);"
    : "";

  const lines: string[] = [];
  const push = (...rules: string[]) => lines.push(...rules);

  /* ---- page, palette and shared custom properties ------------------- */
  push(
    `.ms-profile { --ms-accent: ${accent}; --ms-accent-2: ${accent2}; --ms-panel: ${boxBg}; --ms-border: ${border}; --ms-ink: ${text}; --ms-radius: ${radius}; --ms-glow: ${s.design.glow ? "1" : "0"}; background-color: ${safeColor(s.background.color, "#e5e5e5")}; color: ${text}; }`,
  );
  if (bg) {
    push(
      `.ms-profile .ms-page-bg { background-image: ${toCssImage(bg)}; background-repeat: ${s.background.repeat}; background-size: ${backgroundSizeCss(s.background)}; background-attachment: ${s.background.attachment}; background-position: ${backgroundPositionCss(s.background)}; }`,
    );
  }
  push(
    `.ms-profile .ms-page-bg { position: relative; }`,
    `.ms-profile .ms-profile-body { position: relative; z-index: 1; font-family: ${body}; font-size: ${px(s.fonts.size, 9, 18, 11)}; color: ${text}; }`,
  );
  if (s.background.overlay > 0) {
    push(
      `.ms-profile .ms-page-bg::before { content: ""; position: absolute; inset: 0; background: rgba(0,0,0,${(
        Math.round(s.background.overlay) / 100
      ).toFixed(2)}); pointer-events: none; z-index: 0; }`,
    );
  }

  const textures: Record<string, string> = {
    scanlines:
      "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0 1px, transparent 1px 3px)",
    grid: "linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px)",
    dots: `radial-gradient(${fade(accent, 0.35)} 1px, transparent 1.5px)`,
    paper:
      "repeating-linear-gradient(115deg, rgba(120,90,60,0.05) 0 2px, transparent 2px 5px)",
    stars: `radial-gradient(${fade(headerText, 0.75)} 1px, transparent 1.5px), radial-gradient(${fade(accent, 0.65)} 1px, transparent 1.5px)`,
    noise:
      "repeating-radial-gradient(circle at 17% 32%, rgba(255,255,255,0.06) 0 1px, transparent 1px 3px)",
  };
  const textureSize: Record<string, string> = {
    scanlines: "auto",
    grid: "22px 22px, 22px 22px",
    dots: "14px 14px",
    paper: "auto",
    stars: "80px 80px, 120px 120px",
    noise: "auto",
  };
  if (texture !== "none" && textures[texture]) {
    push(
      `.ms-profile[data-ms-texture="${texture}"] .ms-page-bg::after { content: ""; position: absolute; inset: 0; z-index: 0; pointer-events: none; background-image: ${textures[texture]}; background-size: ${textureSize[texture]}; opacity: 0.55; }`,
    );
  }

  push(
    `.ms-profile .ms-profile-body a { color: ${link}; }`,
    `.ms-profile .ms-profile-body a:hover, .ms-profile .ms-profile-body a:focus-visible { color: ${linkHover}; }`,
    `.ms-profile .ms-muted { color: ${muted}; }`,
    `.ms-profile .ms-heading, .ms-profile .ms-box-header .ms-heading { font-family: ${heading}; color: ${headingColor}; }`,
    `.ms-profile .ms-box { background: ${boxBg}; border: ${borderWidth} ${s.boxes.borderStyle} ${border}; border-radius: ${radius}; ${shadow} color: ${text}; }`,
    `.ms-profile .ms-box-header { background: linear-gradient(180deg, ${headerFrom} 0%, ${headerTo} 100%); color: ${headerText}; border-radius: ${radius} ${radius} 0 0; }`,
    `.ms-profile .ms-box-header .ms-heading { color: inherit; }`,
    `.ms-profile .ms-contact th { color: ${headingColor}; }`,
    `.ms-profile .ms-comment { border-color: ${fade(border, 0.6)}; }`,
    `.ms-profile .ms-profile-body blockquote { border-color: ${accent}; }`,
  );

  /* ---- banner ------------------------------------------------------- */
  push(
    `.ms-profile .ms-banner { height: ${px(s.banner.height, 40, 400, 120)}; border-bottom-color: ${accent}; ${
      banner
        ? `background-image: ${toCssImage(banner)}; background-size: ${
            s.banner.scale > 100 ? `${s.banner.scale}%` : "cover"
          }; background-position: ${safePosition(s.banner.position || "center center")};`
        : `background-image: linear-gradient(120deg, ${headerFrom}, ${headerTo});`
    } }`,
    `.ms-profile .ms-banner-title { color: ${safeColor(s.banner.titleColor, "#fff")}; font-family: ${titleFont}; text-align: ${s.banner.align}; }`,
  );

  /* ---- picture frame ------------------------------------------------- */
  push(
    `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { width: ${px(s.profilePic.size, 80, 320, 170)}; border: 3px solid ${safeColor(s.profilePic.border, "#003366")}; ${s.profilePic.rounded ? "border-radius: 50%;" : ""} }`,
    `.ms-profile .ms-top8-item img, .ms-profile .ms-top8-item .ms-top8-fallback { border-color: ${border}; background: ${fade(accent, 0.22)}; color: ${headingColor}; }`,
  );

  /* ---- tabs (new in-theme profile navigation) ----------------------- */
  push(
    `.ms-profile .ms-tabs { display: flex; flex-wrap: wrap; gap: 3px; padding: 4px 0 0; margin: 0 0 7px; border-bottom: 2px solid ${fade(border, 0.85)}; }`,
    `.ms-profile .ms-tab { font-family: ${heading}; font-size: ${Math.max(9, s.fonts.size - 1)}px; line-height: 1.2; cursor: pointer; padding: 3px 9px; border: ${borderWidth} solid ${fade(border, 0.9)}; border-bottom: none; border-radius: ${radiusNum ? `${radiusNum}px ${radiusNum}px 0 0` : "0"}; background: ${fade(boxBg, 0.72)}; color: ${muted}; }`,
    `.ms-profile .ms-tab:hover { color: ${headingColor}; background: ${fade(accent, 0.16)}; }`,
    `.ms-profile .ms-tab:focus-visible { outline: 2px solid ${accent2}; outline-offset: 2px; }`,
    `.ms-profile .ms-tab.is-active, .ms-profile .ms-tab[aria-current="true"] { background: linear-gradient(180deg, ${headerFrom}, ${headerTo}); color: ${headerText}; border-color: ${accent}; }`,
  );

  /* ---- music player -------------------------------------------------- */
  const playerSkins: Record<string, { bg: string; fg: string; border: string; accent: string }> = {
    classic: { bg: headerFrom, fg: headerText, border, accent },
    neon: { bg: "#100022", fg: "#f8efff", border: accent2, accent },
    goth: { bg: "#140609", fg: "#e8dede", border: "#6b0f1a", accent: "#c1122f" },
    pixel: { bg: "#141428", fg: "#e8ffd6", border: "#33ff33", accent: "#ffcc00" },
    glitter: { bg: "#ffe3f1", fg: "#5a1b3d", border: "#ff71b8", accent: "#ff2f9a" },
    chrome: { bg: "linear-gradient(180deg, #f7f9fb, #b9c2cc 45%, #e8edf2 55%, #8e99a6)", fg: "#14171c", border: "#f4f6f8", accent: "#0d1117" },
    vapor: { bg: "linear-gradient(135deg, #25003f, #6a0f8f 55%, #ff4fa3)", fg: "#fff4ff", border: "#38f6ff", accent: "#38f6ff" },
    scene: { bg: "#fff1fa", fg: "#2b0a1e", border: accent2, accent },
    emo: { bg: "#0e0b10", fg: "#e6dde4", border: accent, accent: accent2 },
    ornate: { bg: "#1a1216", fg: "#f0e6d8", border: "#b08d57", accent: "#d4af6a" },
    grunge: { bg: "#2d2a24", fg: "#ece3d2", border: "#6e6557", accent: "#c9b48a" },
    cyber: { bg: "#051018", fg: "#e6ffff", border: accent, accent },
    glass: { bg: fade(boxBg, 0.55), fg: text, border: fade(headerText, 0.75), accent },
    matrix: { bg: "#020a04", fg: "#b8ffc4", border: "#1f8a3b", accent: "#42ff6b" },
    pastel: { bg: fade(accent, 0.16), fg: text, border: accent2, accent },
    sakura: { bg: "#ffe6ef", fg: "#5b2139", border: "#ef9ebd", accent: "#d6336c" },
    dreamy: { bg: "linear-gradient(135deg, #efe6ff, #fbe9ff)", fg: "#39234f", border: "#c7a8ea", accent: "#8c52c9" },
    nature: { bg: "#eef3e4", fg: "#23331f", border: "#7d9467", accent: "#4f7743" },
    cozy: { bg: "#f4e8d5", fg: "#432f20", border: "#b69372", accent: "#8a5a3b" },
    mono: { bg: "#ffffff", fg: "#111111", border: "#111111", accent: "#111111" },
    romantic: { bg: "#fff0f2", fg: "#4b1d27", border: "#c98b95", accent: "#a4133c" },
    ocean: { bg: "linear-gradient(135deg, #063b53, #0a6f8f)", fg: "#eafcff", border: "#5fd0e6", accent: "#7ff0ff" },
    sunset: { bg: "linear-gradient(135deg, #5b1d55, #b23a48 55%, #f08a4b)", fg: "#fff3e6", border: "#ffc38a", accent: "#ffd166" },
    midnight: { bg: "#0b132b", fg: "#e2e8f5", border: "#3a506b", accent: "#8fb8ff" },
    collage: { bg: "#f5efe2", fg: "#26221c", border: "#3b372f", accent: "#d1495b" },
    arcade: { bg: "#0a0a18", fg: "#f6f1ff", border: "#ffcc00", accent: "#33ff66" },
    hidden: { bg: boxBg, fg: text, border, accent },
  };
  const palette = playerSkins[s.musicPlayer.skin] ?? playerSkins.classic;
  push(
    `.ms-profile .ms-player { --ms-music-bg: ${palette.bg}; --ms-music-fg: ${palette.fg}; --ms-music-border: ${palette.border}; --ms-music-accent: ${palette.accent}; font-family: ${heading}; background: ${palette.bg}; color: ${palette.fg}; border: 2px solid ${palette.border}; }`,
    `.ms-profile .ms-player a, .ms-profile .ms-player button, .ms-profile .ms-player .ms-muted { color: ${palette.fg}; }`,
    `.ms-profile .ms-player-title, .ms-profile .ms-player-artist { color: ${palette.fg}; }`,
    `.ms-profile .ms-player-sub { color: ${fade(palette.fg, 0.78)}; }`,
    `.ms-profile .ms-player-cover { border: 2px solid ${palette.border}; background: ${fade(palette.fg, 0.12)}; }`,
    `.ms-profile .ms-player-btn { border: 1px solid ${fade(palette.fg, 0.85)}; background: ${fade(palette.fg, 0.16)}; color: ${palette.fg}; border-radius: ${variant === "pixel" ? "0" : "2px"}; }`,
    `.ms-profile .ms-player-btn:hover { background: ${palette.accent}; color: ${inkOn(palette.accent)}; }`,
    `.ms-profile .ms-player-btn:focus-visible, .ms-profile .ms-player-seek:focus-visible, .ms-profile .ms-player-volume:focus-visible { outline: 2px solid ${palette.accent}; outline-offset: 2px; }`,
    `.ms-profile .ms-player-btn[aria-pressed="true"], .ms-profile .ms-player-track.is-active { background: ${fade(palette.accent, 0.24)}; }`,
    `.ms-profile .ms-player-seek, .ms-profile .ms-player-volume { accent-color: ${palette.accent}; }`,
    `.ms-profile .ms-player-seek::-webkit-slider-runnable-track, .ms-profile .ms-player-volume::-webkit-slider-runnable-track { background: ${fade(palette.fg, 0.28)}; }`,
    `.ms-profile .ms-player-seek::-webkit-slider-thumb, .ms-profile .ms-player-volume::-webkit-slider-thumb { background: ${palette.accent}; }`,
    `.ms-profile .ms-player-bar { border-color: ${fade(palette.fg, 0.7)}; background: ${fade(palette.fg, 0.18)}; }`,
    `.ms-profile .ms-player-bar span { background: ${palette.accent}; }`,
    `.ms-profile .ms-player-list { border-top: 1px solid ${fade(palette.fg, 0.35)}; }`,
    `.ms-profile .ms-player-track { color: ${palette.fg}; border-radius: 2px; }`,
    `.ms-profile .ms-player-track:hover { background: ${fade(palette.fg, 0.14)}; }`,
    `.ms-profile .ms-player-track.is-active { color: ${palette.accent}; font-weight: bold; }`,
    `.ms-profile .ms-player-error { background: ${fade(palette.fg, 0.14)}; border-left: 3px solid ${palette.accent}; }`,
    `.ms-profile .ms-player-note { border-color: ${fade(palette.fg, 0.55)}; }`,
    `.ms-profile .ms-viz { color: ${palette.accent}; }`,
    `.ms-profile .ms-player-wrap { margin-bottom: 7px; }`,
  );

  /* ---- buttons, fields, focus, scrollbars ---------------------------- */
  push(
    `.ms-profile button, .ms-profile .retro-btn { font-family: ${heading}; }`,
    `.ms-profile button:focus-visible, .ms-profile a:focus-visible, .ms-profile input:focus-visible, .ms-profile textarea:focus-visible, .ms-profile select:focus-visible { outline: 2px solid ${accent2}; outline-offset: 2px; }`,
    `.ms-profile .retro-btn { background: ${fade(boxBg, 0.92)}; border: 1px solid ${border}; color: ${text}; }`,
    `.ms-profile .retro-btn:hover { background: ${fade(accent, 0.2)}; }`,
    `.ms-profile .retro-btn-primary { background: linear-gradient(180deg, ${headerFrom}, ${headerTo}); border-color: ${accent}; color: ${headerText}; }`,
    `.ms-profile .retro-input, .ms-profile .retro-textarea { background: ${fade(boxBg, 0.95)}; border-color: ${border}; color: ${text}; }`,
    `.ms-profile * { scrollbar-color: ${accent} ${fade(border, 0.35)}; scrollbar-width: thin; }`,
    `.ms-profile ::-webkit-scrollbar { width: 10px; height: 10px; }`,
    `.ms-profile ::-webkit-scrollbar-track { background: ${fade(border, 0.25)}; }`,
    `.ms-profile ::-webkit-scrollbar-thumb { background: ${accent}; border: 2px solid ${fade(border, 0.25)}; }`,
  );

  /* ---- responsive columns ------------------------------------------- */
  push(
    `.ms-profile .ms-columns { display: flex; gap: 8px; align-items: flex-start; }`,
    `@media (max-width: 560px) { .ms-profile .ms-columns { flex-direction: column; } .ms-profile .ms-columns > * { width: 100% !important; flex: 1 1 auto !important; min-width: 0 !important; } }`,
  );

  /* ---- variant: whole-component design languages --------------------- */
  if (variant === "chrome") {
    push(
      `.ms-profile .ms-box { background-image: linear-gradient(160deg, rgba(255,255,255,0.85), rgba(214,221,228,0.9) 48%, rgba(255,255,255,0.7)); border: 1px solid #f7fafc; outline: 1px solid #8d99a6; box-shadow: 0 1px 0 #ffffff inset, 0 2px 6px rgba(20, 25, 32, 0.25); }`,
      `.ms-profile .ms-box-header { background: linear-gradient(180deg, #fdfefe, #aab6c2 48%, #eef2f5 52%, #7d8996); color: #10151b; text-shadow: 0 1px 0 rgba(255,255,255,0.7); border-bottom: 1px solid #5f6b77; }`,
      `.ms-profile .ms-banner { box-shadow: inset 0 0 0 2px #ffffff, inset 0 0 0 4px #8d99a6, inset 0 -40px 60px rgba(0,0,0,0.25); }`,
      `.ms-profile .ms-banner-title { color: #f8fbff; text-shadow: 0 1px 0 #2a3540, 0 2px 6px rgba(0,0,0,0.55); letter-spacing: 1px; }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border: 4px solid #ffffff; outline: 2px solid #8d99a6; box-shadow: 0 3px 8px rgba(0,0,0,0.35); }`,
      `.ms-profile .ms-tab { background: linear-gradient(180deg, #ffffff, #c3ccd5); color: #26313c; border-color: #8d99a6; }`,
      `.ms-profile .ms-tab.is-active { background: linear-gradient(180deg, #eff5fa, #8fa3b5); color: #0d1520; }`,
      `.ms-profile .ms-player { border-radius: 8px; box-shadow: inset 0 1px 0 #ffffff, 0 2px 8px rgba(0,0,0,0.35); }`,
      `.ms-profile .ms-player-btn { background: linear-gradient(180deg, #ffffff, #b8c2cc 55%, #e9eef3 60%, #8b97a3); color: #10161d; border: 1px solid #5f6b77; }`,
    );
  } else if (variant === "pixel") {
    push(
      `.ms-profile .ms-box { border: 3px solid ${border}; border-radius: 0; box-shadow: 4px 4px 0 ${fade(headerFrom, 0.65)}; }`,
      `.ms-profile .ms-box-header { text-transform: uppercase; letter-spacing: 1px; border-bottom: 3px solid ${fade(headerText, 0.55)}; }`,
      `.ms-profile .ms-banner-title { text-transform: uppercase; letter-spacing: 2px; text-shadow: 3px 3px 0 rgba(0,0,0,0.7); }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border-width: 4px; border-radius: 0; box-shadow: 4px 4px 0 ${fade(headerFrom, 0.65)}; }`,
      `.ms-profile .ms-tab { border: 2px solid ${border}; border-bottom: none; border-radius: 0; text-transform: uppercase; letter-spacing: 0.5px; }`,
      `.ms-profile .ms-player { border-width: 3px; border-radius: 0; box-shadow: 4px 4px 0 rgba(0,0,0,0.5); }`,
      `.ms-profile .ms-player-cover { border-width: 3px; border-radius: 0; }`,
    );
  } else if (variant === "vapor") {
    push(
      `.ms-profile .ms-box { border: 1px solid ${fade(accent, 0.8)}; box-shadow: 0 0 0 1px ${fade(accent2, 0.35)}, 0 0 18px ${fade(accent, 0.35)}; }`,
      `.ms-profile .ms-box-header { background: linear-gradient(90deg, ${accent2}, ${accent}); text-transform: uppercase; letter-spacing: 2px; }`,
      `.ms-profile .ms-banner { border-bottom: 2px solid ${accent}; box-shadow: 0 0 24px ${fade(accent2, 0.55)}; }`,
      `.ms-profile .ms-banner-title { text-shadow: 0 0 6px ${accent}, 0 0 18px ${accent2}; letter-spacing: 3px; }`,
      `.ms-profile .ms-tab { border-radius: 999px; border: 1px solid ${accent}; background: ${fade(accent, 0.12)}; color: ${text}; }`,
      `.ms-profile .ms-tab.is-active { background: linear-gradient(90deg, ${accent2}, ${accent}); color: #ffffff; box-shadow: 0 0 12px ${fade(accent, 0.7)}; }`,
      `.ms-profile .ms-player { border-color: ${accent}; box-shadow: 0 0 16px ${fade(accent2, 0.5)}; }`,
    );
  } else if (variant === "scene") {
    push(
      `.ms-profile .ms-box:nth-child(odd) { transform: rotate(-0.4deg); }`,
      `.ms-profile .ms-box { border: 2px dashed ${fade(accent2, 0.75)}; box-shadow: 2px 2px 0 ${fade(accent, 0.35)}; }`,
      `.ms-profile .ms-box-header { background: linear-gradient(90deg, ${accent2}, ${accent} 60%, ${headerTo}); letter-spacing: 1px; }`,
      `.ms-profile .ms-banner-title { text-shadow: 1px 1px 0 ${accent2}, -1px -1px 0 ${accent}; }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border: 5px solid #ffffff; box-shadow: 0 2px 0 ${accent2}, 0 4px 8px rgba(0,0,0,0.25); transform: rotate(-2deg); }`,
      `.ms-profile .ms-tab { border-radius: 999px; border: 2px solid ${accent2}; color: ${headingColor}; background: ${fade(accent, 0.18)}; }`,
      `.ms-profile .ms-tab.is-active { background: ${accent2}; color: #ffffff; }`,
      `.ms-profile .ms-player { border-radius: 12px; border-style: dashed; }`,
    );
  } else if (variant === "emo" || variant === "goth" || variant === "romantic") {
    const ornate = variant === "goth" || variant === "romantic";
    push(
      `.ms-profile .ms-box { border-width: ${ornate ? 3 : 2}px; border-style: ${ornate ? "double" : "solid"}; box-shadow: 0 2px 10px rgba(0,0,0,0.45); }`,
      `.ms-profile .ms-box-header { text-transform: uppercase; letter-spacing: ${ornate ? "2px" : "1px"}; border-bottom: ${ornate ? "1px solid " + accent : "none"}; }`,
      `.ms-profile .ms-banner { border-bottom: 3px ${ornate ? "double" : "solid"} ${accent}; }`,
      `.ms-profile .ms-banner-title { text-transform: uppercase; letter-spacing: 2px; text-shadow: 0 0 8px ${fade(accent, 0.65)}; }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border: 3px ${ornate ? "double" : "solid"} ${accent}; box-shadow: 0 0 0 4px ${fade(boxBg, 0.8)}, 0 0 14px rgba(0,0,0,0.5); }`,
      `.ms-profile .ms-tab { background: transparent; color: ${muted}; border: none; border-bottom: 2px solid transparent; text-transform: uppercase; letter-spacing: 1px; border-radius: 0; }`,
      `.ms-profile .ms-tab.is-active { background: transparent; color: ${accent}; border-bottom-color: ${accent}; }`,
      `.ms-profile .ms-player { border-color: ${accent}; box-shadow: 0 0 0 1px ${fade(accent, 0.45)}, 0 0 18px rgba(0,0,0,0.55); }`,
      `.ms-profile .ms-player-title { text-transform: uppercase; letter-spacing: 1px; }`,
    );
  } else if (variant === "grunge" || variant === "collage") {
    push(
      `.ms-profile .ms-box:nth-child(even) { transform: rotate(0.5deg); }`,
      `.ms-profile .ms-box { border-style: dashed; border-color: ${fade(border, 0.95)}; box-shadow: 2px 3px 0 rgba(0,0,0,0.28); }`,
      `.ms-profile .ms-box-header { text-transform: uppercase; letter-spacing: 1px; transform: rotate(-0.4deg); }`,
      `.ms-profile .ms-box-header::after { content: ""; display: block; width: 46px; height: 3px; margin-top: 2px; background: ${accent}; opacity: 0.6; }`,
      `.ms-profile .ms-banner-title { text-transform: uppercase; letter-spacing: 2px; text-shadow: 2px 2px 0 rgba(0,0,0,0.6); }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border: 6px solid ${fade(boxBg, 0.92)}; box-shadow: 2px 4px 8px rgba(0,0,0,0.4); transform: rotate(-1.5deg); }`,
      `.ms-profile .ms-tab { border: 1px solid ${border}; background: ${fade(boxBg, 0.65)}; transform: rotate(-1deg); }`,
      `.ms-profile .ms-tab.is-active { background: ${accent}; color: ${headerText}; }`,
      `.ms-profile .ms-player { border-style: dashed; border-width: 2px; }`,
    );
  } else if (variant === "cyber") {
    push(
      `.ms-profile .ms-box { border: 1px solid ${accent}; clip-path: polygon(0 6px, 6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%); box-shadow: 0 0 14px ${fade(accent, 0.45)}; }`,
      `.ms-profile .ms-box-header { background: linear-gradient(90deg, ${fade(accent, 0.28)}, ${fade(accent2, 0.22)}); text-transform: uppercase; letter-spacing: 3px; border-bottom: 1px solid ${accent}; }`,
      `.ms-profile .ms-banner { border-bottom: 1px solid ${accent}; box-shadow: 0 0 22px ${fade(accent, 0.5)}; }`,
      `.ms-profile .ms-banner-title { text-transform: uppercase; letter-spacing: 4px; text-shadow: 0 0 6px ${accent}, 0 0 18px ${accent2}; }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border: 2px solid ${accent}; box-shadow: 0 0 14px ${fade(accent, 0.65)}; }`,
      `.ms-profile .ms-tab { border: 1px solid ${fade(accent, 0.7)}; border-bottom: none; clip-path: polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px); text-transform: uppercase; letter-spacing: 1px; }`,
      `.ms-profile .ms-tab.is-active { box-shadow: 0 0 12px ${fade(accent, 0.7)}; }`,
      `.ms-profile .ms-player { box-shadow: 0 0 18px ${fade(accent, 0.45)}; }`,
    );
  } else if (variant === "terminal") {
    push(
      `.ms-profile .ms-box { border: 1px solid ${border}; border-radius: 0; box-shadow: none; }`,
      `.ms-profile .ms-box-header { background: ${fade(accent, 0.12)}; color: ${accent}; border-bottom: 1px solid ${fade(accent, 0.5)}; font-family: 'Lucida Console', Monaco, monospace; text-transform: uppercase; letter-spacing: 1px; }`,
      `.ms-profile .ms-box-header::before { content: "> "; }`,
      `.ms-profile .ms-banner-title { font-family: 'Lucida Console', Monaco, monospace; text-transform: uppercase; letter-spacing: 3px; }`,
      `.ms-profile .ms-tabs { border-bottom: 1px dashed ${fade(accent, 0.7)}; }`,
      `.ms-profile .ms-tab { background: transparent; border: none; border-radius: 0; color: ${muted}; }`,
      `.ms-profile .ms-tab::before { content: "["; } .ms-profile .ms-tab::after { content: "]"; }`,
      `.ms-profile .ms-tab.is-active { background: ${fade(accent, 0.18)}; color: ${accent}; }`,
      `.ms-profile .ms-player { border-radius: 0; font-family: 'Lucida Console', Monaco, monospace; }`,
    );
  } else if (variant === "glass") {
    push(
      `.ms-profile .ms-box { background: ${fade(boxBg, 0.32)}; backdrop-filter: blur(8px); border: 1px solid ${fade(headerText, 0.65)}; border-radius: ${Math.max(10, radiusNum)}px; box-shadow: 0 8px 22px rgba(0,0,0,0.22); }`,
      `.ms-profile .ms-box-header { background: ${fade(headerText, 0.14)}; border-bottom: 1px solid ${fade(headerText, 0.35)}; }`,
      `.ms-profile .ms-tab { background: ${fade(boxBg, 0.25)}; border: 1px solid ${fade(headerText, 0.5)}; border-bottom: none; border-radius: 999px 999px 0 0; }`,
      `.ms-profile .ms-tab.is-active { background: ${fade(accent, 0.5)}; }`,
      `.ms-profile .ms-player { border-radius: 12px; backdrop-filter: blur(6px); }`,
    );
  } else if (variant === "pastel" || variant === "dreamy" || variant === "nature") {
    push(
      `.ms-profile .ms-box { border-radius: ${Math.max(10, radiusNum)}px; box-shadow: 0 5px 14px ${fade(accent, 0.22)}; border-color: ${fade(border, 0.65)}; }`,
      `.ms-profile .ms-box-header { border-radius: ${Math.max(10, radiusNum)}px ${Math.max(10, radiusNum)}px 0 0; }`,
      `.ms-profile .ms-banner-title { letter-spacing: 1px; text-shadow: 0 2px 6px rgba(0,0,0,0.35); }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border: 4px solid ${fade(boxBg, 0.95)}; box-shadow: 0 4px 14px ${fade(accent, 0.4)}; ${variant === "nature" ? "border-radius: 18px 4px 18px 4px;" : "border-radius: 18px;"} }`,
      `.ms-profile .ms-tab { border-radius: 999px; border: 1px solid ${fade(border, 0.7)}; background: ${fade(boxBg, 0.6)}; }`,
      `.ms-profile .ms-tab.is-active { background: linear-gradient(180deg, ${accent}, ${accent2}); color: #ffffff; box-shadow: 0 2px 8px ${fade(accent, 0.45)}; }`,
      `.ms-profile .ms-player { border-radius: 14px; box-shadow: 0 4px 12px ${fade(accent, 0.28)}; }`,
    );
  } else if (variant === "cozy") {
    push(
      `.ms-profile .ms-box { border-radius: 8px 8px 14px 14px; background-image: repeating-linear-gradient(115deg, rgba(120,90,60,0.045) 0 2px, transparent 2px 5px); box-shadow: 0 3px 0 ${fade(border, 0.35)}; }`,
      `.ms-profile .ms-box-header { border-radius: 8px 8px 0 0; text-transform: none; letter-spacing: 1px; }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border: 5px solid #fffaf0; box-shadow: 0 3px 8px rgba(60,40,20,0.3); transform: rotate(-1deg); }`,
      `.ms-profile .ms-tab { border-radius: 8px 8px 0 0; background: ${fade(boxBg, 0.7)}; }`,
      `.ms-profile .ms-tab.is-active { background: ${accent}; color: #fffaf0; }`,
      `.ms-profile .ms-player { border-radius: 10px; }`,
    );
  } else if (variant === "minimal") {
    push(
      `.ms-profile .ms-box { border: 1px solid ${fade(border, 0.55)}; border-radius: ${radius}; box-shadow: none; }`,
      `.ms-profile .ms-box-header { background: transparent; color: ${headingColor}; border-bottom: 1px solid ${fade(border, 0.45)}; }`,
      `.ms-profile .ms-box-header .ms-heading { color: ${headingColor}; }`,
      `.ms-profile .ms-banner-title { letter-spacing: 1px; font-weight: normal; }`,
      `.ms-profile .ms-tab { border: none; border-bottom: 2px solid transparent; background: transparent; border-radius: 0; }`,
      `.ms-profile .ms-tab.is-active { background: transparent; color: ${headingColor}; border-bottom-color: ${accent}; }`,
      `.ms-profile .ms-player { border-width: 1px; box-shadow: none; }`,
    );
  } else if (variant === "mono") {
    push(
      `.ms-profile .ms-box { border: 2px solid #111111; box-shadow: 4px 4px 0 #111111; }`,
      `.ms-profile .ms-box-header { background: #111111; color: #ffffff; }`,
      `.ms-profile .ms-banner-title { text-transform: uppercase; letter-spacing: 4px; text-shadow: none; }`,
      `.ms-profile .ms-pic img, .ms-profile .ms-pic-fallback { border: 4px solid #111; filter: grayscale(1); }`,
      `.ms-profile .ms-tab { border: 2px solid #111; background: #fff; color: #111; border-bottom: none; }`,
      `.ms-profile .ms-tab.is-active { background: #111; color: #fff; }`,
      `.ms-profile .ms-player { border: 2px solid #111; }`,
      `.ms-profile .ms-player-cover { filter: grayscale(1); }`,
    );
  } else {
    /* classic MySpace: boxy raised tabs, 2006 header bars */
    push(
      `.ms-profile .ms-tab { box-shadow: inset 0 1px 0 ${fade(headerText, 0.45)}; }`,
      `.ms-profile .ms-box-header { text-shadow: 1px 1px 0 rgba(0,0,0,0.35); }`,
      `.ms-profile .ms-player { border-radius: 0; }`,
    );
  }

  if (s.effects.glitterText) {
    push(
      `.ms-profile .ms-glitter { text-shadow: 0 0 3px #fff, 0 0 6px #ff66cc, 1px 1px 0 #ffcc00; }`,
    );
  }
  if (s.effects.glowBorders || s.design.glow) {
    push(
      `.ms-profile .ms-box { box-shadow: 0 0 6px ${fade(accent, 0.55)}, 0 0 16px rgba(0,0,0,0.3); }`,
    );
  }
  if (s.effects.marqueeMood) {
    push(`.ms-profile .retro-marquee { background: ${fade(accent, 0.15)}; border-color: ${border}; color: ${text}; }`);
  }

  push(
    `@media (prefers-reduced-motion: reduce) { .ms-profile *, .ms-profile *::before, .ms-profile *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }`,
  );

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
  // Saved layouts from before the design tokens have no preset id. Reporting
  // one would make the gallery claim a theme they never chose, so they stay
  // unidentified until the member applies a catalogue theme.
  const designProvided = Boolean(
    raw.design &&
      typeof raw.design === "object" &&
      typeof (raw.design as { presetId?: unknown }).presetId === "string",
  );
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
  merged.background.size = (["auto", "cover", "contain", "custom"] as const).includes(
    merged.background.size as "custom",
  )
    ? merged.background.size
    : base.background.size;
  // Layouts saved before the sliders existed only carry a nine-way
  // `position`; the numbers are derived from it once, so nothing they chose
  // moves on its own after this update.
  const rawBackground = ((raw.background ?? {}) as Record<string, unknown>) ?? {};
  const legacy = backgroundPercents(merged.background.position);
  merged.background.posX = clampNumber(rawBackground.posX, 0, 100, legacy.x);
  merged.background.posY = clampNumber(rawBackground.posY, 0, 100, legacy.y);
  merged.background.width = clampNumber(rawBackground.width, 10, 300, 100);
  merged.background.height = clampNumber(rawBackground.height, 10, 300, 100);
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
    accent: safeColor(merged.colors.accent, base.colors.accent),
    accent2: safeColor(merged.colors.accent2, base.colors.accent2),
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
  merged.banner.position = safePosition(
    merged.banner.position || "center center",
  );
  merged.banner.scale = Math.min(
    200,
    Math.max(100, Math.round(Number(merged.banner.scale) || 100)),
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
  merged.layout.sizes = normalizeBoxSizes(
    (merged.layout as { sizes?: unknown }).sizes,
  );
  merged.musicPlayer.skin = (MUSIC_SKINS as readonly string[]).includes(
    merged.musicPlayer.skin,
  )
    ? merged.musicPlayer.skin
    : "classic";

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
  // design tokens: old layouts have no `design`, so they fall back to the
  // classic look instead of losing their saved colours and pictures
  const rawDesign = (merged.design ?? {}) as Partial<ThemeSettings["design"]>;
  merged.design = {
    variant: (THEME_VARIANTS as readonly string[]).includes(String(rawDesign.variant))
      ? String(rawDesign.variant)
      : base.design.variant,
    texture: (THEME_TEXTURES as readonly string[]).includes(String(rawDesign.texture))
      ? String(rawDesign.texture)
      : base.design.texture,
    presetId: designProvided
      ? String(rawDesign.presetId ?? "").slice(0, 60)
      : "",
    glow: rawDesign.glow === true,
  };
  merged.advancedCss = sanitizeScopedCss(String(merged.advancedCss ?? ""));
  merged.customHtml = sanitizeCustomHtml(merged.customHtml);
  merged.version = 1;
  return merged;
}
