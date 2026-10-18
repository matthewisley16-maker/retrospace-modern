/**
 * GLOBAL WEBSITE UI THEMES.
 *
 * One source of truth for the appearance of the shared site: navigation, page
 * backgrounds, panels, buttons, inputs, tables, the shell, footers and every
 * other piece of the shared interface. Each theme expands into a flat map of
 * CSS custom properties (`--site-*`) which are written onto <html> when the
 * theme is applied, so switching costs one style recalculation and no reload.
 *
 * IMPORTANT — this must never touch a member's own profile. Profiles are
 * painted by `.ms-*` rules and the CSS generated from their saved theme
 * settings; none of those rules read a `--site-*` variable. The two systems
 * stay separate: this file only describes the website around the profile.
 */

export type SiteThemeCategory =
  | "Classic"
  | "Retro"
  | "Dark"
  | "Neon"
  | "Soft"
  | "Nature"
  | "Modern";

export const SITE_THEME_CATEGORIES: readonly SiteThemeCategory[] = [
  "Classic",
  "Retro",
  "Dark",
  "Neon",
  "Soft",
  "Nature",
  "Modern",
];

/* ------------------------------------------------------------------ */
/*  Colour helpers (hex in, hex out, so every token stays testable)    */
/* ------------------------------------------------------------------ */

type Rgb = { r: number; g: number; b: number; a: number };

/** `#abc`, `#aabbcc` and `rgba(r, g, b, a)` — anything else returns null. */
export function parseColor(value: string): Rgb | null {
  const text = String(value ?? "").trim();
  const hex = text.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const raw = hex[1];
    const full =
      raw.length === 3
        ? raw
            .split("")
            .map((c) => c + c)
            .join("")
        : raw;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
      a: 1,
    };
  }
  const rgba = text.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i,
  );
  if (!rgba) return null;
  return {
    r: Number(rgba[1]),
    g: Number(rgba[2]),
    b: Number(rgba[3]),
    a: rgba[4] === undefined ? 1 : Number(rgba[4]),
  };
}

function toHex({ r, g, b }: Rgb): string {
  const part = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value)))
      .toString(16)
      .padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

/** Paint a possibly-translucent colour over an opaque background. */
export function flatten(value: string, background: string): string {
  const top = parseColor(value);
  const under = parseColor(background);
  if (!top) return background;
  if (!under || top.a >= 1) return toHex(top);
  return toHex({
    r: top.r * top.a + under.r * (1 - top.a),
    g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a),
    a: 1,
  });
}

/** Mix `pct`% of `toward` into `from` (both hex). */
export function blend(from: string, toward: string, pct: number): string {
  const a = parseColor(from);
  const b = parseColor(toward);
  if (!a) return toward;
  if (!b) return from;
  const t = Math.max(0, Math.min(1, pct));
  return toHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
    a: 1,
  });
}

function channelLuminance(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance of an opaque colour (0 = black, 1 = white). */
export function luminance(value: string, background = "#ffffff"): number {
  const flat = flatten(value, background);
  const rgb = parseColor(flat) ?? { r: 0, g: 0, b: 0, a: 1 };
  return (
    0.2126 * channelLuminance(rgb.r) +
    0.7152 * channelLuminance(rgb.g) +
    0.0722 * channelLuminance(rgb.b)
  );
}

/** WCAG contrast ratio between two colours (1–21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a, b);
  const lb = luminance(b, a);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

const INK_LIGHT = "#ffffff";
const INK_DARK = "#11161d";

/** The more readable of two inks over a background — used for bars and buttons. */
export function readableOn(background: string): string {
  return contrastRatio(INK_LIGHT, background) >= contrastRatio(INK_DARK, background)
    ? INK_LIGHT
    : INK_DARK;
}

/**
 * A bar colour plus the ink that reads on it, nudged just enough (a few percent,
 * invisible in practice) to clear WCAG AA when a mid-tone colour sits on the
 * fence. Every theme therefore ships readable bars without hand-tuning.
 */
export function contrastPair(background: string): { bg: string; ink: string } {
  const ink = readableOn(background);
  const away = ink === INK_LIGHT ? "#000000" : "#ffffff";
  let bg = background;
  let ratio = contrastRatio(ink, bg);
  for (let step = 1; step <= 12 && ratio < 4.6; step += 1) {
    bg = blend(background, away, step * 0.035);
    ratio = contrastRatio(ink, bg);
  }
  return { bg, ink };
}

/* ------------------------------------------------------------------ */
/*  Theme definition                                                   */
/* ------------------------------------------------------------------ */

export type SiteThemeInput = {
  id: string;
  name: string;
  description: string;
  category: SiteThemeCategory;
  mode: "light" | "dark";
  /** page background and its optional gradient / texture */
  page: string;
  pageImage?: string;
  /** the primary reading colours */
  text: string;
  muted: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  /** bars: navigation, box titles, masthead, footer */
  nav: string;
  titleBar: string;
  titleBarImage?: string;
  shellBg: string;
  shellStrip: string;
  footer: string;
  /** interactive: buttons, primary actions, inputs */
  button: string;
  buttonBorder?: string;
  primary: string;
  input: string;
  inputBorder?: string;
  /** links and decorative accents */
  link: string;
  linkHover?: string;
  accent: string;
  highlight: string;
  /** shape and depth */
  radius?: string;
  shadow?: string;
  blur?: string;
  /** subtle pattern painted over page surfaces */
  texture?: "none" | "pixel" | "scanlines" | "dots" | "grid";
  /** body font stack; profiles keep their own fonts, so this never leaks into one */
  font?: string;
};

export type SiteTheme = SiteThemeInput & {
  /** flat `--site-*` map applied to <html> and reused by the gallery previews */
  vars: Record<string, string>;
};

/** The keys a preview needs to paint itself; exported for the gallery and tests. */
export const SITE_VAR_KEYS = [
  "--site-page-bg",
  "--site-page-image",
  "--site-page-size",
  "--site-text",
  "--site-heading",
  "--site-muted",
  "--site-surface",
  "--site-surface-alt",
  "--site-border",
  "--site-border-soft",
  "--site-border-strong",
  "--site-radius",
  "--site-shadow",
  "--site-blur",
  "--site-backdrop",
  "--site-title-bg",
  "--site-title-image",
  "--site-title-text",
  "--site-nav-bg",
  "--site-nav-text",
  "--site-nav-hover-bg",
  "--site-nav-hover-text",
  "--site-nav-active-bg",
  "--site-nav-active-text",
  "--site-nav-divider",
  "--site-tabs-bg",
  "--site-tab-bg",
  "--site-tab-text",
  "--site-tab-active-bg",
  "--site-tab-active-text",
  "--site-btn-bg",
  "--site-btn-text",
  "--site-btn-border",
  "--site-btn-hover-bg",
  "--site-btn-hover-text",
  "--site-btn-disabled-bg",
  "--site-btn-disabled-text",
  "--site-primary-bg",
  "--site-primary-text",
  "--site-primary-border",
  "--site-primary-hover-bg",
  "--site-primary-hover-text",
  "--site-input-bg",
  "--site-input-text",
  "--site-input-border",
  "--site-focus",
  "--site-selection-bg",
  "--site-selection-text",
  "--site-link",
  "--site-link-hover",
  "--site-link-visited",
  "--site-table-head-bg",
  "--site-table-head-text",
  "--site-table-head-border",
  "--site-table-border",
  "--site-shell-bg",
  "--site-shell-strip-bg",
  "--site-shell-text",
  "--site-shell-muted",
  "--site-logo-bg",
  "--site-logo-text",
  "--site-logo-border",
  "--site-wordmark",
  "--site-footer-bg",
  "--site-footer-border",
  "--site-footer-text",
  "--site-avatar-bg",
  "--site-avatar-text",
  "--site-highlight-bg",
  "--site-highlight-border",
  "--site-highlight-text",
  "--site-accent",
  "--site-accent-tint",
  "--site-accent-border",
  "--site-accent-ink",
  "--site-tag-bg",
  "--site-tag-border",
  "--site-tag-text",
  "--site-edit-bg",
  "--site-edit-border",
  "--site-edit-text",
  "--site-dirty-bg",
  "--site-dirty-border",
  "--site-dirty-text",
  "--site-error-bg",
  "--site-error-border",
  "--site-error-text",
  "--site-ok-bg",
  "--site-ok-border",
  "--site-ok-text",
] as const;

const TEXTURE_IMAGES: Record<string, string> = {
  // 4px squares: a hint of dithered 8-bit shading
  pixel:
    "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.08) 1px, transparent 1px)",
  scanlines:
    "repeating-linear-gradient(0deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 3px)",
  dots: "radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)",
  grid:
    "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
  none: "",
};

const TEXTURE_SIZES: Record<string, string> = {
  pixel: "4px 4px, 4px 4px",
  scanlines: "auto",
  dots: "14px 14px",
  grid: "28px 28px, 28px 28px",
  none: "auto",
};

/**
 * Expands one compact theme into the full `--site-*` map.
 *
 * Anything not authored explicitly is derived here (hover states, soft
 * borders, disabled colours, readable ink on bars), which keeps every theme
 * complete and consistent without 80 hand-written values each.
 */
export function expandTheme(input: SiteThemeInput): Record<string, string> {
  const dark = input.mode === "dark";
  const towardText = dark ? "#ffffff" : "#000000";
  // bars and interactive surfaces get their ink from contrastPair, which also
  // nudges an on-the-fence colour until the text on it is comfortably readable
  const nav = contrastPair(input.nav);
  const bar = contrastPair(input.titleBar);
  const primary = contrastPair(input.primary);
  const button = contrastPair(input.button);
  const field = contrastPair(input.input);
  const tableHead = contrastPair(input.titleBar);
  const highlight = contrastPair(input.highlight);
  const ink = nav.ink;
  const titleInk = bar.ink;
  const primaryInk = primary.ink;
  const buttonInk = button.ink;
  const inputInk = field.ink;
  const link = input.link;
  const navHover = contrastPair(blend(nav.bg, towardText, dark ? 0.22 : 0.16));
  const active = contrastPair(blend(nav.bg, input.accent, 0.5));
  const tab = contrastPair(blend(bar.bg, towardText, dark ? 0.18 : 0.12));
  const buttonHover = contrastPair(blend(button.bg, towardText, dark ? 0.18 : 0.1));
  const primaryHover = contrastPair(blend(primary.bg, towardText, dark ? 0.24 : 0.14));
  const tint = contrastPair(blend(input.surface, input.accent, 0.2));
  const tag = contrastPair(blend(input.surface, input.accent, 0.16));
  const texture = TEXTURE_IMAGES[input.texture ?? "none"] ?? "";
  const pageImage =
    input.pageImage ??
    (texture
      ? `${texture}${input.pageImage ? `, ${input.pageImage}` : ""}`
      : "none");

  return {
    "--site-page-bg": input.page,
    "--site-page-image": pageImage,
    "--site-page-size": TEXTURE_SIZES[input.texture ?? "none"] ?? "auto",
    "--site-text": input.text,
    "--site-heading": dark ? blend(input.text, "#ffffff", 0.15) : input.text,
    "--site-muted": input.muted,
    "--site-surface": input.surface,
    "--site-surface-alt": input.surfaceAlt,
    "--site-border": input.border,
    "--site-border-soft": blend(input.surface, input.border, 0.55),
    "--site-border-strong": blend(input.border, input.text, 0.3),
    "--site-radius": input.radius ?? "0px",
    "--site-shadow": input.shadow ?? "none",
    "--site-blur": input.blur ?? "0px",
    "--site-backdrop": input.blur && input.blur !== "0px" ? `blur(${input.blur})` : "none",

    "--site-title-bg": bar.bg,
    "--site-title-image":
      input.titleBarImage ??
      `linear-gradient(180deg, ${blend(bar.bg, "#ffffff", dark ? 0.16 : 0.28)} 0%, ${
        bar.bg
      } 55%, ${blend(bar.bg, "#000000", dark ? 0.24 : 0.16)} 100%)`,
    "--site-title-text": titleInk,

    "--site-nav-bg": nav.bg,
    "--site-nav-text": ink,
    "--site-nav-hover-bg": navHover.bg,
    "--site-nav-hover-text": navHover.ink,
    "--site-nav-active-bg": active.bg,
    "--site-nav-active-text": active.ink,
    "--site-nav-divider": blend(nav.bg, towardText, dark ? 0.3 : 0.24),

    "--site-tabs-bg": bar.bg,
    "--site-tab-bg": tab.bg,
    "--site-tab-text": tab.ink,
    "--site-tab-active-bg": input.surface,
    "--site-tab-active-text": input.text,

    "--site-btn-bg": button.bg,
    "--site-btn-text": buttonInk,
    "--site-btn-border": input.buttonBorder ?? blend(button.bg, input.text, 0.35),
    "--site-btn-hover-bg": buttonHover.bg,
    "--site-btn-hover-text": buttonHover.ink,
    "--site-btn-disabled-bg": blend(input.surface, input.page, 0.5),
    "--site-btn-disabled-text": blend(input.muted, input.surface, 0.4),

    "--site-primary-bg": primary.bg,
    "--site-primary-text": primaryInk,
    "--site-primary-border": blend(primary.bg, "#000000", dark ? 0.15 : 0.22),
    "--site-primary-hover-bg": primaryHover.bg,
    "--site-primary-hover-text": primaryHover.ink,

    "--site-input-bg": field.bg,
    "--site-input-text": inputInk,
    "--site-input-border": input.inputBorder ?? blend(input.border, input.text, 0.2),
    "--site-focus": input.accent,
    "--site-selection-bg": primary.bg,
    "--site-selection-text": primaryInk,

    "--site-link": link,
    "--site-link-hover": input.linkHover ?? input.accent,
    "--site-link-visited": blend(link, dark ? "#ffffff" : "#000000", 0.28),

    "--site-table-head-bg": tableHead.bg,
    "--site-table-head-text": tableHead.ink,
    "--site-table-head-border": blend(input.border, input.text, 0.18),
    "--site-table-border": blend(input.surface, input.border, 0.6),

    "--site-shell-bg": input.shellBg,
    "--site-shell-strip-bg": input.shellStrip,
    "--site-shell-text": input.text,
    "--site-shell-muted": input.muted,
    "--site-logo-bg": primary.bg,
    "--site-logo-text": primaryInk,
    "--site-logo-border": blend(primary.bg, "#000000", 0.25),
    "--site-wordmark": input.primary,

    "--site-footer-bg": input.footer,
    "--site-footer-border": input.border,
    "--site-footer-text": input.muted,

    "--site-avatar-bg": blend(input.surface, input.accent, 0.22),
    "--site-avatar-text": blend(input.text, input.accent, 0.25),

    "--site-highlight-bg": highlight.bg,
    "--site-highlight-border": blend(highlight.bg, input.text, 0.25),
    "--site-highlight-text": highlight.ink,
    "--site-accent": input.accent,
    "--site-accent-tint": tint.bg,
    "--site-accent-border": blend(input.border, input.accent, 0.45),
    "--site-accent-ink": tint.ink,
    "--site-tag-bg": tag.bg,
    "--site-tag-border": blend(input.border, input.accent, 0.4),
    "--site-tag-text": tag.ink,
    "--site-edit-bg": tint.bg,
    "--site-edit-border": blend(input.accent, input.text, 0.25),
    "--site-edit-text": tint.ink,
    "--site-dirty-bg": highlight.bg,
    "--site-dirty-border": blend(highlight.bg, input.text, 0.25),
    "--site-dirty-text": highlight.ink,

    "--site-error-bg": dark ? blend(input.surface, "#ff5555", 0.18) : "#ffeeee",
    "--site-error-border": dark ? "#ff7b7b" : "#cc0000",
    "--site-error-text": dark ? "#ffb3b3" : "#990000",
    "--site-ok-bg": dark ? blend(input.surface, "#33dd88", 0.18) : "#eeffee",
    "--site-ok-border": dark ? "#4ade80" : "#009900",
    "--site-ok-text": dark ? "#9df5b8" : "#006600",
  };
}

function theme(input: SiteThemeInput): SiteTheme {
  return { ...input, vars: expandTheme(input) };
}

/* ------------------------------------------------------------------ */
/*  The catalogue                                                      */
/* ------------------------------------------------------------------ */

export const LIGHT_THEME_ID = "light";
export const DARK_THEME_ID = "dark";
export const DEFAULT_SITE_THEME = LIGHT_THEME_ID;

export const SITE_THEMES: readonly SiteTheme[] = [
  theme({
    id: "light",
    name: "Classic Light",
    description: "The original 2006 blue-on-white RetroSpace, exactly as it shipped.",
    category: "Classic",
    mode: "light",
    page: "#e5e5e5",
    text: "#000000",
    muted: "#666666",
    surface: "#ffffff",
    surfaceAlt: "#f7f7f7",
    border: "#6699cc",
    nav: "#003366",
    titleBar: "#336699",
    shellBg: "#ffffff",
    shellStrip: "#f4f4f4",
    footer: "#f4f4f4",
    button: "#eef1f4",
    buttonBorder: "#7f9db9",
    primary: "#003366",
    input: "#ffffff",
    inputBorder: "#7f9db9",
    link: "#003399",
    linkHover: "#cc0000",
    accent: "#003366",
    highlight: "#ffffcc",
  }),
  theme({
    id: "dark",
    name: "Retro Dark",
    description: "The site's dark mode: deep slate panels with soft blue highlights.",
    category: "Dark",
    mode: "dark",
    page: "#0f141a",
    text: "#d9e2ec",
    muted: "#93a3b5",
    surface: "#171e26",
    surfaceAlt: "#1d2731",
    border: "#35506d",
    nav: "#0d1620",
    titleBar: "#1e3346",
    shellBg: "#161d26",
    shellStrip: "#121821",
    footer: "#131a22",
    button: "#22303f",
    primary: "#2c4a66",
    input: "#101821",
    link: "#8fbcf5",
    linkHover: "#ffa8c0",
    accent: "#2c4a66",
    highlight: "#1f2c1a",
  }),

  /* ------------------------------- Classic ------------------------------- */
  theme({
    id: "classic-myspace",
    name: "Classic MySpace",
    description: "Nostalgic 2003 blue chrome, grey page and warm orange accents.",
    category: "Classic",
    mode: "light",
    page: "#dfe4ee",
    pageImage: "linear-gradient(180deg, #eef2f9 0%, #dbe2ee 100%)",
    text: "#141c2b",
    muted: "#5c6a80",
    surface: "#ffffff",
    surfaceAlt: "#f2f5fa",
    border: "#a8bcd8",
    nav: "#003399",
    titleBar: "#1a3f8f",
    shellBg: "#ffffff",
    shellStrip: "#eceff5",
    footer: "#e6eaf3",
    button: "#e7edf5",
    buttonBorder: "#8fa6c4",
    primary: "#1a4fbf",
    input: "#ffffff",
    link: "#1a4fbf",
    linkHover: "#c8501e",
    accent: "#e8792b",
    highlight: "#fff3bf",
    radius: "0px",
  }),
  theme({
    id: "digital-nostalgia",
    name: "Digital Nostalgia",
    description: "Playful early-internet blue with dot texture and orange highlights.",
    category: "Classic",
    mode: "light",
    page: "#dbe4f3",
    text: "#10203a",
    muted: "#55688c",
    surface: "#ffffff",
    surfaceAlt: "#eff4fc",
    border: "#9fb6d8",
    nav: "#24408f",
    titleBar: "#3a5bbd",
    shellBg: "#ffffff",
    shellStrip: "#e9eef8",
    footer: "#e4ebf7",
    button: "#e6ecf9",
    buttonBorder: "#8fa6d8",
    primary: "#e0521f",
    input: "#ffffff",
    link: "#1b48b8",
    linkHover: "#e0521f",
    accent: "#38c172",
    highlight: "#fff8c9",
    texture: "dots",
  }),

  /* -------------------------------- Retro -------------------------------- */
  theme({
    id: "y2k-chrome",
    name: "Y2K Chrome",
    description: "Brushed silver surfaces, glossy bars and cool metallic accents.",
    category: "Retro",
    mode: "light",
    page: "#c9ced6",
    pageImage:
      "linear-gradient(160deg, #f4f6f9 0%, #c9ced6 45%, #aeb6c1 100%)",
    text: "#1d222a",
    muted: "#5e6672",
    surface: "#f4f6f9",
    surfaceAlt: "#e4e8ee",
    border: "#9aa4b2",
    nav: "#3c4652",
    titleBar: "#8f9bab",
    titleBarImage:
      "linear-gradient(180deg, #fbfcfe 0%, #c8d0da 48%, #8f9bab 52%, #dde3ea 100%)",
    shellBg: "#eef1f5",
    shellStrip: "#dde2e9",
    footer: "#dfe4ea",
    button: "#e3e8ee",
    buttonBorder: "#8b96a5",
    primary: "#5b6b80",
    input: "#ffffff",
    inputBorder: "#98a3b1",
    link: "#24549a",
    linkHover: "#0f6fbf",
    accent: "#8fd0ff",
    highlight: "#e8f4ff",
    radius: "2px",
    shadow: "inset 0 1px 0 rgba(255,255,255,0.8), 0 1px 2px rgba(20,30,45,0.18)",
  }),
  theme({
    id: "retro-arcade",
    name: "Retro Arcade",
    description: "Coin-op cabinet purple with pixel shading, gold coins and neon green.",
    category: "Retro",
    mode: "dark",
    page: "#0d0b1e",
    text: "#eae6ff",
    muted: "#a49ad6",
    surface: "#171238",
    surfaceAlt: "#1e1850",
    border: "#3b2f7a",
    nav: "#1b1450",
    titleBar: "#3a2ba8",
    shellBg: "#161041",
    shellStrip: "#120d33",
    footer: "#120d33",
    button: "#251c63",
    buttonBorder: "#4b3ba0",
    primary: "#ffcc00",
    input: "#100b2e",
    link: "#6ee7ff",
    linkHover: "#ffcc00",
    accent: "#33ff66",
    highlight: "#2a1f66",
    texture: "pixel",
  }),
  theme({
    id: "vaporwave",
    name: "Vaporwave",
    description: "Miami sunset purple, cyan and hot pink with a soft grid horizon.",
    category: "Retro",
    mode: "dark",
    page: "#1b1035",
    pageImage:
      "linear-gradient(180deg, #2b1055 0%, #4b1f7a 55%, #7a3f9d 100%)",
    text: "#f4ebff",
    muted: "#bda6e6",
    surface: "#2a1a4a",
    surfaceAlt: "#341f5c",
    border: "#5b3a95",
    nav: "#3b1d6e",
    titleBar: "#7b5bd6",
    titleBarImage: "linear-gradient(120deg, #ff71ce 0%, #b967ff 55%, #01cdfe 100%)",
    shellBg: "#26144a",
    shellStrip: "#1f1040",
    footer: "#1f1040",
    button: "#3a2166",
    primary: "#ff71ce",
    input: "#1d0f3c",
    link: "#01cdfe",
    linkHover: "#ff71ce",
    accent: "#01cdfe",
    highlight: "#4a2b7a",
    radius: "2px",
    texture: "grid",
  }),

  /* -------------------------------- Neon --------------------------------- */
  theme({
    id: "cyberpunk",
    name: "Cyberpunk Neon",
    description: "Charcoal night city with electric cyan edges and magenta neon.",
    category: "Neon",
    mode: "dark",
    page: "#08080f",
    pageImage:
      "radial-gradient(900px 420px at 15% -10%, rgba(0,229,255,0.16), transparent 60%), radial-gradient(700px 380px at 100% 0%, rgba(255,43,214,0.14), transparent 60%)",
    text: "#e8ecf8",
    muted: "#8e97bd",
    surface: "#12121f",
    surfaceAlt: "#181830",
    border: "#2c2c55",
    nav: "#0f0f22",
    titleBar: "#1c1c40",
    shellBg: "#0d0d1c",
    shellStrip: "#0a0a16",
    footer: "#0a0a16",
    button: "#1b1b34",
    buttonBorder: "#3a3a70",
    primary: "#ff2bd6",
    input: "#0d0d1c",
    inputBorder: "#34346a",
    link: "#5cf2ff",
    linkHover: "#ff6ae8",
    accent: "#00e5ff",
    highlight: "#1a1a3a",
  }),
  theme({
    id: "midnight-blue",
    name: "Midnight Blue",
    description: "Deep navy with elegant steel-blue highlights for late-night scrolling.",
    category: "Dark",
    mode: "dark",
    page: "#0b1626",
    text: "#dce8f7",
    muted: "#93aac6",
    surface: "#122236",
    surfaceAlt: "#16293f",
    border: "#26415f",
    nav: "#0a1a2e",
    titleBar: "#1e3b62",
    shellBg: "#0e1d31",
    shellStrip: "#0a1524",
    footer: "#0a1524",
    button: "#1b3049",
    buttonBorder: "#31506f",
    primary: "#2f6fb8",
    input: "#0c1c2e",
    link: "#8fc2ff",
    linkHover: "#c3e0ff",
    accent: "#7fb6ff",
    highlight: "#17304d",
  }),
  theme({
    id: "aurora",
    name: "Aurora",
    description: "Northern lights: teal, green, blue and violet across a polar night.",
    category: "Neon",
    mode: "dark",
    page: "#06121a",
    pageImage:
      "radial-gradient(800px 420px at 10% -10%, rgba(20,184,166,0.22), transparent 62%), radial-gradient(720px 420px at 90% 10%, rgba(167,139,250,0.22), transparent 62%), linear-gradient(180deg, #06121a 0%, #0b2030 100%)",
    text: "#dff3f4",
    muted: "#95b8bf",
    surface: "#0f2634",
    surfaceAlt: "#14303f",
    border: "#1f4453",
    nav: "#0a2029",
    titleBar: "#124f57",
    titleBarImage: "linear-gradient(120deg, #0f766e 0%, #1d4ed8 60%, #7c3aed 100%)",
    shellBg: "#0b2230",
    shellStrip: "#081a24",
    footer: "#081a24",
    button: "#15384a",
    primary: "#14b8a6",
    input: "#0b2230",
    link: "#5eead4",
    linkHover: "#c4b5fd",
    accent: "#a78bfa",
    highlight: "#123445",
    radius: "12px",
  }),
  theme({
    id: "cyber-glass",
    name: "Cyber Glass",
    description: "Restrained glassmorphism: translucent panels floating over a blue night.",
    category: "Modern",
    mode: "dark",
    page: "#0a1526",
    pageImage:
      "radial-gradient(760px 420px at 20% 0%, rgba(88,199,255,0.20), transparent 60%), radial-gradient(680px 420px at 90% 10%, rgba(120,140,255,0.18), transparent 60%), linear-gradient(160deg, #0a1526 0%, #122236 60%, #0d1a2c 100%)",
    text: "#eaf4ff",
    muted: "#9db4cc",
    surface: "rgba(255,255,255,0.08)",
    surfaceAlt: "rgba(255,255,255,0.14)",
    border: "rgba(255,255,255,0.2)",
    nav: "rgba(9,20,36,0.78)",
    titleBar: "rgba(255,255,255,0.14)",
    titleBarImage: "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.08) 100%)",
    shellBg: "rgba(10,21,38,0.82)",
    shellStrip: "rgba(12,25,44,0.8)",
    footer: "rgba(10,21,38,0.75)",
    button: "rgba(255,255,255,0.12)",
    buttonBorder: "rgba(255,255,255,0.28)",
    primary: "#3ea8e0",
    input: "rgba(255,255,255,0.1)",
    inputBorder: "rgba(255,255,255,0.26)",
    link: "#7dd3fc",
    linkHover: "#c4b5fd",
    accent: "#60d0ff",
    highlight: "rgba(255,255,255,0.16)",
    radius: "10px",
    blur: "12px",
    shadow: "0 10px 30px rgba(4,10,20,0.45)",
  }),

  /* -------------------------------- Soft --------------------------------- */
  theme({
    id: "soft-pastel",
    name: "Soft Pastel",
    description: "Pink, lavender and pale blue over cream — gentle and rounded.",
    category: "Soft",
    mode: "light",
    page: "#fdf5fb",
    pageImage: "linear-gradient(160deg, #fdf1f8 0%, #f2ecff 55%, #eaf3ff 100%)",
    text: "#3b3a4a",
    muted: "#6a6489",
    surface: "#ffffff",
    surfaceAlt: "#faf5ff",
    border: "#e6d9ee",
    nav: "#a892e0",
    titleBar: "#c9b6ea",
    titleBarImage: "linear-gradient(120deg, #f7c8e0 0%, #cfc3f4 100%)",
    shellBg: "#ffffff",
    shellStrip: "#fbf3fa",
    footer: "#f7eef8",
    button: "#fdeef7",
    buttonBorder: "#e6c9e0",
    primary: "#b39ae8",
    input: "#ffffff",
    link: "#7d4fc4",
    linkHover: "#e0669b",
    accent: "#f7a8c8",
    highlight: "#fff0f7",
    radius: "10px",
    shadow: "0 2px 8px rgba(120,100,160,0.12)",
  }),
  theme({
    id: "sakura",
    name: "Sakura",
    description: "Cherry blossom pinks with warm cream paper and soft plum ink.",
    category: "Soft",
    mode: "light",
    page: "#fff5f6",
    pageImage: "linear-gradient(180deg, #fff7f8 0%, #ffeef2 100%)",
    text: "#4a2b32",
    muted: "#856067",
    surface: "#fffdfd",
    surfaceAlt: "#fff2f5",
    border: "#f2d4da",
    nav: "#b4556e",
    titleBar: "#e58aa0",
    titleBarImage: "linear-gradient(120deg, #f7b0c0 0%, #e58aa0 100%)",
    shellBg: "#fffdfd",
    shellStrip: "#fff1f4",
    footer: "#ffeff3",
    button: "#ffeef2",
    buttonBorder: "#f0c3cd",
    primary: "#d9748e",
    input: "#ffffff",
    link: "#b1456a",
    linkHover: "#b4556e",
    accent: "#f19db0",
    highlight: "#ffe9ee",
    radius: "10px",
  }),
  theme({
    id: "bubblegum",
    name: "Bubblegum Pop",
    description: "Loud candy pink and sky blue with very round, toy-like surfaces.",
    category: "Soft",
    mode: "light",
    page: "#fff0f8",
    pageImage: "linear-gradient(160deg, #fff3fa 0%, #ffe6f4 60%, #e9f8ff 100%)",
    text: "#4a1f3a",
    muted: "#8a5575",
    surface: "#ffffff",
    surfaceAlt: "#fff2fa",
    border: "#ffd0e6",
    nav: "#ff5fa2",
    titleBar: "#ff8fc4",
    titleBarImage: "linear-gradient(120deg, #ffa8d2 0%, #ff5fa2 100%)",
    shellBg: "#ffffff",
    shellStrip: "#fff0f8",
    footer: "#ffeaf5",
    button: "#ffe6f4",
    buttonBorder: "#ffb8da",
    primary: "#ff3d8b",
    input: "#ffffff",
    link: "#c6207a",
    linkHover: "#0e8fd0",
    accent: "#7ee0ff",
    highlight: "#ffe0f0",
    radius: "16px",
    shadow: "0 3px 10px rgba(220,80,150,0.18)",
  }),
  theme({
    id: "cloud-white",
    name: "Cloud White",
    description: "Airy whites and pale blue — quiet, clean and easy on the eyes.",
    category: "Soft",
    mode: "light",
    page: "#fbfdff",
    pageImage: "linear-gradient(180deg, #ffffff 0%, #f1f7fe 100%)",
    text: "#1b2a3a",
    muted: "#64798c",
    surface: "#ffffff",
    surfaceAlt: "#f5f9ff",
    border: "#dbe6f2",
    nav: "#e8f1fb",
    titleBar: "#f0f6fd",
    titleBarImage: "linear-gradient(180deg, #ffffff 0%, #e8f1fb 100%)",
    shellBg: "#ffffff",
    shellStrip: "#f7fbff",
    footer: "#f7fbff",
    button: "#f4f8fd",
    buttonBorder: "#cfdff0",
    primary: "#4a90d9",
    input: "#ffffff",
    link: "#1e6dc0",
    linkHover: "#1b5fa8",
    accent: "#9ec9f5",
    highlight: "#eaf4ff",
    radius: "8px",
    shadow: "0 1px 4px rgba(60,100,150,0.1)",
  }),
  theme({
    id: "winter-frost",
    name: "Winter Frost",
    description: "Icy blue and frost white with a faint frozen-glass shine.",
    category: "Soft",
    mode: "light",
    page: "#eef6fb",
    pageImage:
      "linear-gradient(180deg, #f7fbff 0%, #e6f1f9 100%), radial-gradient(600px 300px at 10% 0%, rgba(255,255,255,0.9), transparent 60%)",
    text: "#223a4c",
    muted: "#557687",
    surface: "#ffffff",
    surfaceAlt: "#f3f9fd",
    border: "#d4e6f0",
    nav: "#356b8c",
    titleBar: "#9fc6dd",
    titleBarImage: "linear-gradient(180deg, #dff0fa 0%, #9fc6dd 100%)",
    shellBg: "#ffffff",
    shellStrip: "#f2f9fd",
    footer: "#edf6fc",
    button: "#eef7fd",
    buttonBorder: "#c2dcec",
    primary: "#4a90b8",
    input: "#ffffff",
    link: "#25709b",
    linkHover: "#1c5f86",
    accent: "#bfe3f5",
    highlight: "#e8f6ff",
    radius: "10px",
  }),

  /* ------------------------------- Nature -------------------------------- */
  theme({
    id: "ocean",
    name: "Ocean Blue",
    description: "Cool water blues, teal surf and calm neutral surfaces.",
    category: "Nature",
    mode: "light",
    page: "#eaf4f8",
    pageImage: "linear-gradient(180deg, #f2fafd 0%, #e2f1f7 100%)",
    text: "#0b3140",
    muted: "#4f7382",
    surface: "#ffffff",
    surfaceAlt: "#f1f9fb",
    border: "#c3dde7",
    nav: "#0e4d63",
    titleBar: "#12718f",
    titleBarImage: "linear-gradient(180deg, #2a95b3 0%, #0e5f7c 100%)",
    shellBg: "#ffffff",
    shellStrip: "#eef7fb",
    footer: "#e8f4f9",
    button: "#e6f4f8",
    buttonBorder: "#a9cfdd",
    primary: "#0f7490",
    input: "#ffffff",
    link: "#0b6e8a",
    linkHover: "#0a8fa8",
    accent: "#34c3c0",
    highlight: "#dff7f5",
    radius: "4px",
  }),
  theme({
    id: "forest",
    name: "Forest Green",
    description: "Mossy greens and warm paper neutrals, like a field notebook.",
    category: "Nature",
    mode: "light",
    page: "#eef3e8",
    pageImage: "linear-gradient(180deg, #f4f8ee 0%, #e6eedd 100%)",
    text: "#22301f",
    muted: "#5c6b56",
    surface: "#ffffff",
    surfaceAlt: "#f2f7ec",
    border: "#cfdcc4",
    nav: "#2f4a2a",
    titleBar: "#3f6b36",
    titleBarImage: "linear-gradient(180deg, #527f45 0%, #2f4a2a 100%)",
    shellBg: "#ffffff",
    shellStrip: "#eef4e9",
    footer: "#e9efdf",
    button: "#eaf2e2",
    buttonBorder: "#b7c9a7",
    primary: "#4a7a3d",
    input: "#ffffff",
    link: "#3c6b34",
    linkHover: "#6b8f2f",
    accent: "#8fae5d",
    highlight: "#eaf3dd",
    radius: "4px",
  }),
  theme({
    id: "cozy-cafe",
    name: "Cozy Café",
    description: "Warm browns, cream and a muted sage green — like a corner coffee shop.",
    category: "Nature",
    mode: "light",
    page: "#f6efe6",
    pageImage: "linear-gradient(180deg, #fbf5ec 0%, #f0e5d7 100%)",
    text: "#3a2a20",
    muted: "#856b58",
    surface: "#fffaf4",
    surfaceAlt: "#f6ece0",
    border: "#e2d2c0",
    nav: "#5b3a26",
    titleBar: "#8a5a3b",
    titleBarImage: "linear-gradient(180deg, #a3704c 0%, #6b432a 100%)",
    shellBg: "#fffaf4",
    shellStrip: "#f7ede1",
    footer: "#f2e7d9",
    button: "#f4e8db",
    buttonBorder: "#d3bda6",
    primary: "#8a5a3b",
    input: "#fffdf9",
    link: "#7b4a2c",
    linkHover: "#a3704c",
    accent: "#a8bd8a",
    highlight: "#fdedd6",
    radius: "8px",
  }),
  theme({
    id: "steampunk",
    name: "Steampunk Brass",
    description: "Aged parchment, brass fittings and dark oiled leather.",
    category: "Nature",
    mode: "light",
    page: "#efe4d0",
    pageImage:
      "linear-gradient(180deg, #f7eeda 0%, #e6d8bf 100%), radial-gradient(420px 260px at 100% 0%, rgba(160,120,60,0.14), transparent 60%)",
    text: "#3a2b1b",
    muted: "#7d6a4f",
    surface: "#fbf5e9",
    surfaceAlt: "#f2e8d3",
    border: "#d8c39c",
    nav: "#4a3421",
    titleBar: "#8a6a3a",
    titleBarImage: "linear-gradient(180deg, #b08a4e 0%, #6d5228 100%)",
    shellBg: "#fbf5e9",
    shellStrip: "#f0e5cd",
    footer: "#ece0c8",
    button: "#f0e5cd",
    buttonBorder: "#c4a978",
    primary: "#8a5a2b",
    input: "#fffdf7",
    link: "#8a5a2b",
    linkHover: "#b8862f",
    accent: "#c08a3e",
    highlight: "#f3e3c3",
    radius: "2px",
  }),

  /* -------------------------------- Dark --------------------------------- */
  theme({
    id: "gothic",
    name: "Gothic Dark",
    description: "Black, charcoal and burgundy with muted silver lettering.",
    category: "Dark",
    mode: "dark",
    page: "#0b0a0c",
    text: "#d8d4cf",
    muted: "#8b8580",
    surface: "#16141a",
    surfaceAlt: "#1d1a21",
    border: "#3a2b30",
    nav: "#120f14",
    titleBar: "#6b0f1a",
    titleBarImage: "linear-gradient(180deg, #8c1524 0%, #3a0a11 100%)",
    shellBg: "#121016",
    shellStrip: "#0d0c10",
    footer: "#0d0c10",
    button: "#241f27",
    buttonBorder: "#4a3a40",
    primary: "#7d1420",
    input: "#100e12",
    link: "#c98a8a",
    linkHover: "#e0b0b0",
    accent: "#b3122a",
    highlight: "#2a1a1c",
  }),
  theme({
    id: "halloween",
    name: "Halloween Night",
    description: "Pumpkin orange and toxic green over a violet-black midnight.",
    category: "Dark",
    mode: "dark",
    page: "#100d14",
    pageImage:
      "radial-gradient(700px 380px at 12% -10%, rgba(249,115,22,0.22), transparent 60%), radial-gradient(600px 360px at 95% 5%, rgba(134,239,172,0.14), transparent 60%), linear-gradient(180deg, #100d14 0%, #17121d 100%)",
    text: "#f0e6d8",
    muted: "#a89a86",
    surface: "#1a1620",
    surfaceAlt: "#221c28",
    border: "#3a2c22",
    nav: "#241a12",
    titleBar: "#7c2d12",
    titleBarImage: "linear-gradient(180deg, #f97316 0%, #9a3412 100%)",
    shellBg: "#181420",
    shellStrip: "#120f18",
    footer: "#120f18",
    button: "#2b2219",
    buttonBorder: "#543c26",
    primary: "#f97316",
    input: "#15111a",
    link: "#fdba74",
    linkHover: "#86efac",
    accent: "#86efac",
    highlight: "#2e2116",
    texture: "scanlines",
  }),
  theme({
    id: "cherry-red",
    name: "Cherry Red",
    description: "Sophisticated crimson accents on crisp neutral surfaces.",
    category: "Modern",
    mode: "light",
    page: "#f7f4f4",
    pageImage: "linear-gradient(180deg, #fdfbfb 0%, #f2ecec 100%)",
    text: "#2a1518",
    muted: "#7c5c60",
    surface: "#ffffff",
    surfaceAlt: "#faf5f5",
    border: "#eccfd2",
    nav: "#7a1220",
    titleBar: "#c81f33",
    titleBarImage: "linear-gradient(180deg, #e03a4c 0%, #94131f 100%)",
    shellBg: "#ffffff",
    shellStrip: "#faf3f3",
    footer: "#f7efef",
    button: "#f8efef",
    buttonBorder: "#e0bfc3",
    primary: "#c81f33",
    input: "#ffffff",
    link: "#b3121f",
    linkHover: "#e04a5a",
    accent: "#e8556b",
    highlight: "#ffe3e6",
    radius: "4px",
  }),

  /* ------------------------------- Modern -------------------------------- */
  theme({
    id: "minimal",
    name: "Minimal Modern",
    description: "Clean neutrals, tight type and plain surfaces — none of the glitter.",
    category: "Modern",
    mode: "light",
    page: "#f6f7f9",
    text: "#1c1f23",
    muted: "#6b7280",
    surface: "#ffffff",
    surfaceAlt: "#f3f4f6",
    border: "#e5e7eb",
    nav: "#1f2937",
    titleBar: "#ffffff",
    titleBarImage: "linear-gradient(180deg, #ffffff 0%, #f3f4f6 100%)",
    shellBg: "#ffffff",
    shellStrip: "#f9fafb",
    footer: "#f9fafb",
    button: "#f3f4f6",
    buttonBorder: "#d7dae0",
    primary: "#111827",
    input: "#ffffff",
    link: "#2563eb",
    linkHover: "#1d4ed8",
    accent: "#4b5563",
    highlight: "#f3f4f6",
    radius: "6px",
    shadow: "0 1px 3px rgba(17,24,39,0.08)",
  }),
  theme({
    id: "dreamy-purple",
    name: "Dreamy Purple",
    description: "Violet gradients and soft lilac accents with a dreamy haze.",
    category: "Modern",
    mode: "light",
    page: "#f3edff",
    pageImage: "linear-gradient(160deg, #f6f1ff 0%, #ece2ff 55%, #f7efff 100%)",
    text: "#33265c",
    muted: "#7a6a9e",
    surface: "#ffffff",
    surfaceAlt: "#f6f1ff",
    border: "#d6c8f5",
    nav: "#6b4bb5",
    titleBar: "#8b5cf6",
    titleBarImage: "linear-gradient(120deg, #a78bfa 0%, #6d28d9 100%)",
    shellBg: "#ffffff",
    shellStrip: "#f5f0ff",
    footer: "#f1eaff",
    button: "#f1e9ff",
    buttonBorder: "#cdbcf0",
    primary: "#7c3aed",
    input: "#ffffff",
    link: "#6d28d9",
    linkHover: "#a855f7",
    accent: "#c4b5fd",
    highlight: "#f3e8ff",
    radius: "8px",
    shadow: "0 2px 10px rgba(109,40,217,0.14)",
  }),
  theme({
    id: "sunset",
    name: "Sunset",
    description: "Coral, orange and pink melting into purple dusk.",
    category: "Modern",
    mode: "light",
    page: "#fff1e6",
    pageImage:
      "linear-gradient(180deg, #fff3e8 0%, #ffe3f0 60%, #f6e6ff 100%)",
    text: "#4a2439",
    muted: "#96677f",
    surface: "#fffdfb",
    surfaceAlt: "#fff4ee",
    border: "#f6cdbe",
    nav: "#a63b6b",
    titleBar: "#e4634f",
    titleBarImage: "linear-gradient(120deg, #ff8a5c 0%, #c2417a 100%)",
    shellBg: "#fffdfb",
    shellStrip: "#fff2ea",
    footer: "#ffeadf",
    button: "#ffefe6",
    buttonBorder: "#f3c3b0",
    primary: "#e4634f",
    input: "#ffffff",
    link: "#b8407a",
    linkHover: "#e4634f",
    accent: "#ffb85c",
    highlight: "#fff0d9",
    radius: "8px",
  }),
];

export const SITE_THEME_IDS: readonly string[] = SITE_THEMES.map((entry) => entry.id);

export function isSiteThemeId(value: unknown): value is string {
  return typeof value === "string" && SITE_THEME_IDS.includes(value);
}

/** Never fails: an unknown or missing id falls back to the default theme. */
export function getSiteTheme(id: string | null | undefined): SiteTheme {
  return (
    SITE_THEMES.find((entry) => entry.id === id) ??
    SITE_THEMES.find((entry) => entry.id === DEFAULT_SITE_THEME) ??
    SITE_THEMES[0]
  );
}

/** The same map the gallery previews paint with, so a preview cannot lie. */
export function siteThemeVars(id: string | null | undefined): Record<string, string> {
  return getSiteTheme(id).vars;
}
