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
  | "Modern"
  | "Scene"
  | "Internet"
  | "Music"
  | "Dreamy";

export const SITE_THEME_CATEGORIES: readonly SiteThemeCategory[] = [
  "Classic",
  "Retro",
  "Dark",
  "Neon",
  "Soft",
  "Nature",
  "Modern",
  "Scene",
  "Internet",
  "Music",
  "Dreamy",
];

/**
 * The body font the site has always used. Every theme that does not ask for a
 * different stack gets exactly this, which is why adding `--site-font` leaves
 * the existing themes byte-for-byte identical in appearance.
 */
export const SITE_BODY_FONT = "Verdana, Geneva, Arial, Helvetica, sans-serif";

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
  /**
   * Paint `texture` as its own layer *over* `pageImage`.
   *
   * Older themes predate this and keep the original behaviour (a pattern is
   * only painted when there is no page gradient), so nothing about them moves.
   * New themes opt in, which is what makes a tiled pattern and a full-page
   * gradient possible at the same time — each layer gets its own size.
   */
  textureOnTop?: boolean;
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
  "--site-font",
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
 * Splits a CSS background value into its top-level layers, so a comma inside
 * `gradient(...)` is never mistaken for a layer break. Used to give every
 * layer exactly one size.
 */
export function paintLayers(value: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of value) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      out.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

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
  const textureKey = input.texture ?? "none";
  const texture = TEXTURE_IMAGES[textureKey] ?? "";
  const textureSize = TEXTURE_SIZES[textureKey] ?? "auto";
  // one size per background layer, in the same order: the pattern tiles at its
  // own scale, the page gradient behind it covers the whole page
  const layered = Boolean(input.textureOnTop && texture && input.pageImage);
  const pageImage = layered
    ? `${texture}, ${input.pageImage}`
    : input.pageImage ?? (texture || "none");
  // every layer gets exactly one size: the pattern tiles at its own scale and
  // each gradient layer behind it covers. Fewer sizes would make the first
  // tiling repeat across the gradients and mosaic them.
  const pageSize = layered
    ? [
        ...paintLayers(textureSize),
        ...paintLayers(input.pageImage ?? "").map(() => "auto"),
      ].join(", ")
    : textureSize;

  return {
    "--site-page-bg": input.page,
    "--site-page-image": pageImage,
    "--site-page-size": pageSize,
    "--site-text": input.text,
    "--site-font": input.font ?? SITE_BODY_FONT,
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

  /* -------------------------------- Scene -------------------------------- */
  theme({
    id: "scenecore",
    name: "Scenecore",
    description:
      "Electric pink, neon green and cyan stacked on black — sticker energy and chaotic 2009 sparkle.",
    category: "Scene",
    mode: "dark",
    page: "#12000e",
    pageImage:
      "radial-gradient(620px 320px at 12% 0%, rgba(255,47,176,0.30), transparent 62%), radial-gradient(560px 300px at 88% 8%, rgba(57,255,20,0.20), transparent 60%), radial-gradient(700px 420px at 50% 100%, rgba(97,247,255,0.16), transparent 62%), linear-gradient(165deg, #16000f 0%, #0d0011 60%, #120019 100%)",
    text: "#fff0fb",
    muted: "#d8b0d4",
    surface: "#200224",
    surfaceAlt: "#2a032f",
    border: "#ff5cc8",
    nav: "#2b0324",
    titleBar: "#ff2fb0",
    titleBarImage: "linear-gradient(90deg, #ff2fb0 0%, #b64cff 52%, #39ff14 100%)",
    shellBg: "#1b011f",
    shellStrip: "#230228",
    footer: "#1d0122",
    button: "#30063a",
    buttonBorder: "#ff5cc8",
    primary: "#ff2fb0",
    input: "#25032b",
    inputBorder: "#ff87da",
    link: "#7dffe0",
    linkHover: "#b6ff3a",
    accent: "#39ff14",
    highlight: "#3a0f3a",
    radius: "12px",
    shadow: "0 6px 22px rgba(255,47,176,0.28)",
    texture: "scanlines",
    textureOnTop: true,
  }),
  theme({
    id: "classic-scene",
    name: "Classic Scene Kid",
    description:
      "Magenta, cyan and sunshine yellow on white — the loud, optimistic side of 2008.",
    category: "Scene",
    mode: "light",
    page: "#eef4ff",
    pageImage:
      "linear-gradient(160deg, #ffffff 0%, #e8f6ff 45%, #ffe9f7 100%)",
    text: "#14121f",
    muted: "#5b5a72",
    surface: "#ffffff",
    surfaceAlt: "#f3f7ff",
    border: "#b9c4ea",
    nav: "#d9269a",
    titleBar: "#16b8e0",
    titleBarImage: "linear-gradient(90deg, #d9269a 0%, #7b5cff 50%, #16b8e0 100%)",
    shellBg: "#ffffff",
    shellStrip: "#eef3ff",
    footer: "#e7edff",
    button: "#e9e6ff",
    buttonBorder: "#a9b4e6",
    primary: "#e0268f",
    input: "#ffffff",
    inputBorder: "#a9b4e6",
    link: "#b81f7a",
    linkHover: "#0f7fbf",
    accent: "#ffd400",
    highlight: "#fff7cc",
    radius: "6px",
    shadow: "0 2px 8px rgba(123,92,255,0.18)",
    // the rounded, friendly sans of 2008 social networks
    font: "'Trebuchet MS', Tahoma, Verdana, sans-serif",
  }),
  theme({
    id: "emo-myspace",
    name: "Emo MySpace",
    description:
      "Black and charcoal with deep crimson highlights — dramatic, heartfelt, 2005.",
    category: "Scene",
    mode: "dark",
    page: "#0d0a0d",
    pageImage:
      "radial-gradient(700px 380px at 50% -10%, rgba(162,20,45,0.34), transparent 62%), linear-gradient(180deg, #140d0f 0%, #0b0809 70%, #100a0c 100%)",
    text: "#f2e9ea",
    muted: "#c3aeb2",
    surface: "#17100f",
    surfaceAlt: "#1f1514",
    border: "#5b2a2c",
    nav: "#1a0d10",
    titleBar: "#a3182b",
    titleBarImage: "linear-gradient(180deg, #c22137 0%, #a3182b 52%, #4a0a14 100%)",
    shellBg: "#120c0c",
    shellStrip: "#180f10",
    footer: "#140d0e",
    button: "#2a1a1a",
    buttonBorder: "#6d3235",
    primary: "#c2143a",
    input: "#1b1212",
    inputBorder: "#6d3235",
    link: "#ff8f9e",
    linkHover: "#ffc2c9",
    accent: "#e0234a",
    highlight: "#2a1116",
    radius: "2px",
    shadow: "0 8px 24px rgba(0,0,0,0.55)",
    font: "Tahoma, Verdana, Geneva, sans-serif",
    texture: "scanlines",
    textureOnTop: true,
  }),
  theme({
    id: "pop-punk",
    name: "Pop-Punk",
    description:
      "Paper white, jet black bars and a red that shouts — stencil-and-sharpie energy.",
    category: "Scene",
    mode: "light",
    page: "#f2f0ec",
    pageImage: "linear-gradient(170deg, #fbfaf7 0%, #efede7 55%, #e6e2da 100%)",
    text: "#131313",
    muted: "#5c5852",
    surface: "#ffffff",
    surfaceAlt: "#f4f2ee",
    border: "#b9b2a8",
    nav: "#1b1b1b",
    titleBar: "#d81f26",
    titleBarImage: "linear-gradient(180deg, #ef3b42 0%, #d81f26 52%, #7c0d13 100%)",
    shellBg: "#ffffff",
    shellStrip: "#efece7",
    footer: "#e9e5df",
    button: "#eae7e2",
    buttonBorder: "#8f877c",
    primary: "#c8102e",
    input: "#ffffff",
    inputBorder: "#8f877c",
    link: "#b3141c",
    linkHover: "#1b1b1b",
    accent: "#1b1b1b",
    highlight: "#ffe9a8",
    radius: "4px",
    shadow: "0 3px 0 rgba(19,19,19,0.22)",
    texture: "dots",
    textureOnTop: true,
  }),
  theme({
    id: "mall-goth",
    name: "Mall Goth",
    description:
      "Deep black, muted purple and dark silver — textured, moody, food-court couture.",
    category: "Scene",
    mode: "dark",
    page: "#0c0b10",
    pageImage:
      "radial-gradient(640px 360px at 30% -5%, rgba(107,90,148,0.26), transparent 62%), linear-gradient(180deg, #131120 0%, #0a0910 100%)",
    text: "#e8e6ef",
    muted: "#b0aabf",
    surface: "#15131c",
    surfaceAlt: "#1c1926",
    border: "#3b3550",
    nav: "#191527",
    titleBar: "#4b3f6b",
    titleBarImage: "linear-gradient(180deg, #61527f 0%, #4b3f6b 55%, #241d38 100%)",
    shellBg: "#121019",
    shellStrip: "#171420",
    footer: "#13111b",
    button: "#241f33",
    buttonBorder: "#514670",
    primary: "#6a5a94",
    input: "#171423",
    inputBorder: "#514670",
    link: "#c9b6ff",
    linkHover: "#ff9ee0",
    accent: "#8f7ac2",
    highlight: "#241f33",
    radius: "3px",
    shadow: "0 6px 20px rgba(0,0,0,0.5)",
    texture: "scanlines",
    textureOnTop: true,
  }),
  theme({
    id: "pastel-goth",
    name: "Pastel Goth",
    description:
      "Lavender, mint and pastel pink glowing out of a blackened violet night.",
    category: "Scene",
    mode: "dark",
    page: "#171320",
    pageImage:
      "radial-gradient(600px 340px at 18% 0%, rgba(185,143,224,0.28), transparent 60%), radial-gradient(560px 320px at 86% 12%, rgba(231,154,214,0.20), transparent 60%), linear-gradient(170deg, #221a2e 0%, #14101d 100%)",
    text: "#f6eefc",
    muted: "#c6b6de",
    surface: "#211a2e",
    surfaceAlt: "#2a2138",
    border: "#4e3f68",
    nav: "#2a1f3d",
    titleBar: "#b98fe0",
    titleBarImage: "linear-gradient(90deg, #b98fe0 0%, #e79ad6 55%, #8fe0c4 100%)",
    shellBg: "#1d1729",
    shellStrip: "#241d33",
    footer: "#1f1929",
    button: "#332944",
    buttonBorder: "#6a558c",
    primary: "#e79ad6",
    input: "#221b31",
    inputBorder: "#6a558c",
    link: "#e3b6ff",
    linkHover: "#ffd1ec",
    accent: "#a7f3d0",
    highlight: "#33254a",
    radius: "10px",
    shadow: "0 6px 22px rgba(90,60,130,0.35)",
  }),
  theme({
    id: "cyber-scene",
    name: "Cyber Scene",
    description:
      "Neon green, hot pink and electric blue wired through black terminal panels.",
    category: "Scene",
    mode: "dark",
    page: "#05060a",
    pageImage:
      "radial-gradient(520px 300px at 85% 0%, rgba(255,47,176,0.22), transparent 60%), radial-gradient(600px 340px at 10% 8%, rgba(57,255,20,0.16), transparent 62%), linear-gradient(180deg, #070a12 0%, #04050a 100%)",
    text: "#eafaff",
    muted: "#a8dcdc",
    surface: "#0b0f18",
    surfaceAlt: "#0f1622",
    border: "#19d3ff",
    nav: "#06202b",
    titleBar: "#00e5ff",
    titleBarImage: "linear-gradient(90deg, #00e5ff 0%, #39ff14 55%, #ff2fb0 100%)",
    shellBg: "#070c14",
    shellStrip: "#08192a",
    footer: "#061017",
    button: "#0d2733",
    buttonBorder: "#1fa9c6",
    primary: "#ff2fb0",
    input: "#0a141d",
    inputBorder: "#1fa9c6",
    link: "#7bff2f",
    linkHover: "#61f7ff",
    accent: "#39ff14",
    highlight: "#12303a",
    radius: "6px",
    shadow: "0 0 16px rgba(0,229,255,0.30)",
    texture: "grid",
    textureOnTop: true,
  }),

  /* ------------------------------ Internet ------------------------------- */
  theme({
    id: "webcore",
    name: "Webcore",
    description:
      "Browser grey, beveled panels and a true blue hyperlink — the early web, rebuilt.",
    category: "Internet",
    mode: "light",
    page: "#c9ced6",
    pageImage:
      "linear-gradient(180deg, #e9ecf1 0%, #c9ced6 40%, #b7bcc6 100%)",
    text: "#101215",
    muted: "#4d5259",
    surface: "#ffffff",
    surfaceAlt: "#eceff3",
    border: "#808891",
    nav: "#2b3f7a",
    titleBar: "#3a6ea5",
    titleBarImage: "linear-gradient(180deg, #6d9dcc 0%, #3a6ea5 50%, #22436b 100%)",
    shellBg: "#ffffff",
    shellStrip: "#dfe3e9",
    footer: "#d5dae1",
    button: "#dfe3e9",
    buttonBorder: "#7d858f",
    primary: "#1b4f9c",
    input: "#ffffff",
    inputBorder: "#7d858f",
    link: "#0000ee",
    linkHover: "#cc0000",
    accent: "#ffcc00",
    highlight: "#ffffcc",
    radius: "0px",
    shadow: "1px 1px 0 rgba(255,255,255,0.9)",
    texture: "grid",
    textureOnTop: true,
    font: "Tahoma, Verdana, Geneva, sans-serif",
  }),
  theme({
    id: "frutiger-aero",
    name: "Frutiger Aero",
    description:
      "Glossy glass, vivid aqua and fresh green — 2007's promise that the future is clean.",
    category: "Internet",
    mode: "light",
    page: "#dff2fb",
    pageImage:
      "radial-gradient(720px 380px at 78% -10%, rgba(126,217,87,0.34), transparent 62%), radial-gradient(600px 320px at 12% 6%, rgba(255,255,255,0.85), transparent 60%), linear-gradient(160deg, #eaf9ff 0%, #c9ecf7 55%, #d8f3e0 100%)",
    text: "#0d2b33",
    muted: "#3f6474",
    surface: "#ffffff",
    surfaceAlt: "#eaf8ff",
    border: "#9fd6e8",
    nav: "#1f7fa8",
    titleBar: "#46c2b0",
    titleBarImage: "linear-gradient(180deg, #8fe4d2 0%, #46c2b0 50%, #237f74 100%)",
    shellBg: "#f7fdff",
    shellStrip: "#e6f6fb",
    footer: "#dff1f7",
    button: "#e2f6f3",
    buttonBorder: "#7cc9bd",
    primary: "#17a3b8",
    input: "#ffffff",
    inputBorder: "#7cc9bd",
    link: "#0e6599",
    linkHover: "#16a34a",
    accent: "#7ed957",
    highlight: "#eafbe7",
    radius: "14px",
    shadow: "0 8px 24px rgba(23,163,184,0.22)",
    blur: "8px",
  }),
  theme({
    id: "old-internet",
    name: "Old Internet",
    description:
      "Beige pages, compact panels and plain blue links — a modem-singing 1998 homepage.",
    category: "Internet",
    mode: "light",
    page: "#d4cdbf",
    pageImage: "linear-gradient(180deg, #e6e0d4 0%, #d4cdbf 45%, #c6bfb0 100%)",
    text: "#14110c",
    muted: "#55503f",
    surface: "#ffffff",
    surfaceAlt: "#f2efe8",
    border: "#9a927f",
    nav: "#1b3a6b",
    titleBar: "#5a7dab",
    titleBarImage: "linear-gradient(180deg, #86a3c8 0%, #5a7dab 50%, #35507a 100%)",
    shellBg: "#ffffff",
    shellStrip: "#e2ddd2",
    footer: "#dad4c7",
    button: "#e4e0d6",
    buttonBorder: "#8b8471",
    primary: "#1b3a6b",
    input: "#ffffff",
    inputBorder: "#8b8471",
    link: "#0000ee",
    linkHover: "#008000",
    accent: "#cc6600",
    highlight: "#ffffcc",
    radius: "0px",
    shadow: "none",
    texture: "dots",
    textureOnTop: true,
    font: "Tahoma, Verdana, Geneva, sans-serif",
  }),
  theme({
    id: "y2k-pop",
    name: "Y2K Pop",
    description:
      "Glossy bubblegum pink, chrome trim and iridescent gradients — 2001 as an advert.",
    category: "Internet",
    mode: "light",
    page: "#ffe3f6",
    pageImage:
      "radial-gradient(560px 320px at 82% 0%, rgba(97,232,255,0.42), transparent 62%), radial-gradient(520px 300px at 14% 10%, rgba(255,255,255,0.85), transparent 60%), linear-gradient(150deg, #ffe9f8 0%, #ffd6f0 45%, #e6e2ff 100%)",
    text: "#33102b",
    muted: "#7d4a6b",
    surface: "#ffffff",
    surfaceAlt: "#fff0fa",
    border: "#ffb3e0",
    nav: "#ff4fa3",
    titleBar: "#b98fff",
    titleBarImage: "linear-gradient(90deg, #ffb3e0 0%, #b98fff 50%, #61e8ff 100%)",
    shellBg: "#fffafd",
    shellStrip: "#ffeaf7",
    footer: "#ffe3f3",
    button: "#ffeaf6",
    buttonBorder: "#ffa6d8",
    primary: "#ff3d9a",
    input: "#ffffff",
    inputBorder: "#ffa6d8",
    link: "#b8007f",
    linkHover: "#0aa3d1",
    accent: "#61e8ff",
    highlight: "#fff6cc",
    radius: "16px",
    shadow: "0 8px 20px rgba(255,79,163,0.24)",
    blur: "6px",
  }),
  theme({
    id: "cyber-y2k",
    name: "Cyber Y2K",
    description:
      "Brushed chrome, neon cyan and violet glow on a glossy black launch-daemon.",
    category: "Internet",
    mode: "dark",
    page: "#0a0a12",
    pageImage:
      "linear-gradient(180deg, rgba(159,180,216,0.18) 0%, transparent 34%), radial-gradient(620px 340px at 78% 4%, rgba(110,231,255,0.22), transparent 60%), radial-gradient(520px 300px at 12% 12%, rgba(167,139,250,0.24), transparent 62%), linear-gradient(180deg, #0c0c16 0%, #07070e 100%)",
    text: "#eef2ff",
    muted: "#adb6d0",
    surface: "#14141f",
    surfaceAlt: "#1c1c2b",
    border: "#6f7fa8",
    nav: "#1b2233",
    titleBar: "#9fb4d8",
    titleBarImage: "linear-gradient(180deg, #dfe8f7 0%, #9fb4d8 48%, #5c6c8c 100%)",
    shellBg: "#101018",
    shellStrip: "#15151f",
    footer: "#12121b",
    button: "#202031",
    buttonBorder: "#7f8fb8",
    primary: "#6ee7ff",
    input: "#12121c",
    inputBorder: "#7f8fb8",
    link: "#7fe9ff",
    linkHover: "#c4b5fd",
    accent: "#a78bfa",
    highlight: "#1e2438",
    radius: "10px",
    shadow: "0 10px 26px rgba(110,231,255,0.20)",
    texture: "scanlines",
    textureOnTop: true,
  }),
  theme({
    id: "pixel-nostalgia",
    name: "Pixel Nostalgia",
    description:
      "CRT greys, coin-gold accents and hard 1px borders — a console menu from 1991.",
    category: "Internet",
    mode: "light",
    page: "#dfe3e8",
    pageImage: "linear-gradient(180deg, #eef1f5 0%, #dfe3e8 45%, #cdd3da 100%)",
    text: "#14161c",
    muted: "#4f5560",
    surface: "#ffffff",
    surfaceAlt: "#e9edf2",
    border: "#7a828d",
    nav: "#2b2b3a",
    titleBar: "#4b4b6b",
    titleBarImage: "linear-gradient(180deg, #74749c 0%, #4b4b6b 50%, #2b2b40 100%)",
    shellBg: "#ffffff",
    shellStrip: "#dfe4ea",
    footer: "#d6dbe2",
    button: "#e6eaf0",
    buttonBorder: "#6f7783",
    primary: "#d13a2f",
    input: "#ffffff",
    inputBorder: "#6f7783",
    link: "#1f5fbf",
    linkHover: "#d13a2f",
    accent: "#f4c542",
    highlight: "#fdf3c8",
    radius: "0px",
    shadow: "2px 2px 0 rgba(43,43,58,0.35)",
    texture: "pixel",
    textureOnTop: true,
    font: "'Courier New', Courier, monospace",
  }),
  theme({
    id: "digital-glitch",
    name: "Digital Glitch",
    description:
      "Near-black panels split by controlled RGB fringing — datamoshed but readable.",
    category: "Internet",
    mode: "dark",
    page: "#08090c",
    pageImage:
      "linear-gradient(90deg, rgba(255,47,109,0.10) 0 2px, transparent 2px 9px, rgba(51,225,255,0.10) 9px 10px, transparent 10px 18px), radial-gradient(600px 320px at 70% 0%, rgba(51,225,255,0.14), transparent 62%), linear-gradient(180deg, #0a0c11 0%, #06070a 100%)",
    text: "#eaf0f5",
    muted: "#a3b0bd",
    surface: "#0f1218",
    surfaceAlt: "#141922",
    border: "#2f3a4a",
    nav: "#101722",
    titleBar: "#1c2534",
    titleBarImage: "linear-gradient(90deg, #ff2f6d 0%, #1c2534 22%, #1c2534 78%, #33e1ff 100%)",
    shellBg: "#0c0f14",
    shellStrip: "#10141b",
    footer: "#0d1016",
    button: "#182030",
    buttonBorder: "#3b4a60",
    primary: "#ff2f6d",
    input: "#0e1219",
    inputBorder: "#3b4a60",
    link: "#33e1ff",
    linkHover: "#ff5c87",
    accent: "#33e1ff",
    highlight: "#1b2333",
    radius: "2px",
    shadow: "0 4px 18px rgba(51,225,255,0.18)",
    texture: "scanlines",
    textureOnTop: true,
    font: "'Lucida Console', Monaco, monospace",
  }),
  theme({
    id: "internet-angel",
    name: "Internet Angel",
    description:
      "Pearlescent white, pale pink and translucent panels with delicate star dust.",
    category: "Internet",
    mode: "light",
    page: "#fdf6fb",
    pageImage:
      "radial-gradient(560px 300px at 20% 0%, rgba(255,255,255,0.95), transparent 60%), radial-gradient(620px 340px at 84% 8%, rgba(214,232,255,0.5), transparent 62%), linear-gradient(165deg, #fffafd 0%, #fdeef8 55%, #f1f4ff 100%)",
    text: "#3a2c3f",
    muted: "#6b5a74",
    surface: "#ffffff",
    surfaceAlt: "#fdf2f9",
    border: "#f0d4e6",
    nav: "#d8a7cd",
    titleBar: "#ecd0ea",
    titleBarImage: "linear-gradient(90deg, #fff2fb 0%, #ecd0ea 50%, #dbe6ff 100%)",
    shellBg: "#fffafd",
    shellStrip: "#fdf1f9",
    footer: "#fbeaf5",
    button: "#fdf0f8",
    buttonBorder: "#e6bcd9",
    primary: "#c86fa8",
    input: "#ffffff",
    inputBorder: "#e6bcd9",
    link: "#a84b8f",
    linkHover: "#6f9ad6",
    accent: "#ffd9ec",
    highlight: "#fff2fb",
    radius: "18px",
    shadow: "0 8px 26px rgba(200,111,168,0.18)",
    blur: "8px",
    texture: "dots",
    textureOnTop: true,
  }),

  /* -------------------------------- Music -------------------------------- */
  theme({
    id: "indie-sleaze",
    name: "Indie Sleaze",
    description:
      "Warm flash-lit charcoal, grain and muted brick red — a blurry club photo, 2010.",
    category: "Music",
    mode: "dark",
    page: "#141110",
    pageImage:
      "radial-gradient(640px 340px at 70% 0%, rgba(217,119,87,0.24), transparent 60%), linear-gradient(180deg, #1a1614 0%, #100d0c 100%)",
    text: "#f2ece7",
    muted: "#bfb2a9",
    surface: "#1c1815",
    surfaceAlt: "#241f1b",
    border: "#4a4038",
    nav: "#221c19",
    titleBar: "#8c3b32",
    titleBarImage: "linear-gradient(180deg, #b1584a 0%, #8c3b32 52%, #52201b 100%)",
    shellBg: "#181413",
    shellStrip: "#1e1917",
    footer: "#191514",
    button: "#2a2320",
    buttonBorder: "#5d5147",
    primary: "#c2503f",
    input: "#1d1815",
    inputBorder: "#5d5147",
    link: "#ff9b8a",
    linkHover: "#ffd0a8",
    accent: "#d97757",
    highlight: "#2e2420",
    radius: "3px",
    shadow: "0 6px 20px rgba(0,0,0,0.5)",
    texture: "pixel",
    textureOnTop: true,
  }),
  theme({
    id: "indie-grunge",
    name: "Indie Grunge",
    description:
      "Cream paper, washed olive and faded black — a photocopied zine cover.",
    category: "Music",
    mode: "light",
    page: "#e8e4d8",
    pageImage:
      "linear-gradient(165deg, #f3f0e6 0%, #e8e4d8 45%, #ddd8c8 100%)",
    text: "#1f1d18",
    muted: "#5d5a4a",
    surface: "#f6f3e9",
    surfaceAlt: "#ece8dc",
    border: "#a8a390",
    nav: "#3f4436",
    titleBar: "#6b6f52",
    titleBarImage: "linear-gradient(180deg, #8f936f 0%, #6b6f52 50%, #414536 100%)",
    shellBg: "#f4f1e7",
    shellStrip: "#eae6da",
    footer: "#e6e2d6",
    button: "#eeeadd",
    buttonBorder: "#9a937c",
    primary: "#4f5540",
    input: "#fdfbf4",
    inputBorder: "#9a937c",
    link: "#5a4a14",
    linkHover: "#8a5a20",
    accent: "#b8a06a",
    highlight: "#f2ecc8",
    radius: "2px",
    shadow: "0 3px 0 rgba(31,29,24,0.16)",
    // editorial serif, like the zine it is imitating
    font: "Georgia, 'Times New Roman', serif",
    texture: "dots",
    textureOnTop: true,
  }),
  theme({
    id: "dream-pop",
    name: "Dream Pop",
    description:
      "Hazy lavender, soft pink and midnight blue blending into a shoegaze fog.",
    category: "Music",
    mode: "dark",
    page: "#1a1730",
    pageImage:
      "radial-gradient(680px 380px at 24% -6%, rgba(177,140,240,0.40), transparent 62%), radial-gradient(620px 340px at 82% 10%, rgba(240,166,224,0.28), transparent 62%), linear-gradient(175deg, #211d3f 0%, #161329 100%)",
    text: "#f0ecff",
    muted: "#b8b3da",
    surface: "#221f3c",
    surfaceAlt: "#2a2650",
    border: "#4c4677",
    nav: "#2b2752",
    titleBar: "#6f63b8",
    titleBarImage: "linear-gradient(90deg, #8f7ae0 0%, #6f63b8 55%, #4a4380 100%)",
    shellBg: "#1e1b38",
    shellStrip: "#262246",
    footer: "#201d3c",
    button: "#2e2a54",
    buttonBorder: "#5f5892",
    primary: "#b18cf0",
    input: "#221f42",
    inputBorder: "#5f5892",
    link: "#f0a6e0",
    linkHover: "#a7d8ff",
    accent: "#8fd6ff",
    highlight: "#302a5c",
    radius: "14px",
    shadow: "0 12px 34px rgba(90,70,160,0.38)",
    blur: "10px",
  }),
  theme({
    id: "bedroom-pop",
    name: "Bedroom Pop",
    description:
      "Warm cream, dusty pink and muted blue — soft-lit, understated, home-recorded.",
    category: "Music",
    mode: "light",
    page: "#f6efe4",
    pageImage:
      "radial-gradient(560px 300px at 80% 0%, rgba(201,139,139,0.28), transparent 62%), linear-gradient(170deg, #fbf6ec 0%, #f6efe4 55%, #efe6d8 100%)",
    text: "#2b2723",
    muted: "#6a605a",
    surface: "#fffaf2",
    surfaceAlt: "#f4ece0",
    border: "#d9c9b6",
    nav: "#5f6f86",
    titleBar: "#c98b8b",
    titleBarImage: "linear-gradient(90deg, #e0a9a4 0%, #c98b8b 52%, #8f8fb0 100%)",
    shellBg: "#fffdf8",
    shellStrip: "#f4ece0",
    footer: "#f0e7da",
    button: "#f3ebdf",
    buttonBorder: "#c4ab92",
    primary: "#b9766a",
    input: "#fffdf8",
    inputBorder: "#c4ab92",
    link: "#7d4f6a",
    linkHover: "#4f6f8f",
    accent: "#8fb3c9",
    highlight: "#fdf0d5",
    radius: "10px",
    shadow: "0 6px 20px rgba(120,95,70,0.18)",
  }),
  theme({
    id: "darkwave",
    name: "Darkwave",
    description:
      "Midnight black, deep violet and burgundy in a cold, cavernous gradient.",
    category: "Music",
    mode: "dark",
    page: "#08060d",
    pageImage:
      "radial-gradient(620px 340px at 20% -8%, rgba(140,47,99,0.34), transparent 62%), radial-gradient(560px 300px at 84% 6%, rgba(74,36,64,0.36), transparent 62%), linear-gradient(180deg, #0c0917 0%, #060409 100%)",
    text: "#ece7f5",
    muted: "#aba1c2",
    surface: "#120f1b",
    surfaceAlt: "#181425",
    border: "#3a2f52",
    nav: "#150f22",
    titleBar: "#4a2440",
    titleBarImage: "linear-gradient(90deg, #6d2f5a 0%, #4a2440 50%, #2a1838 100%)",
    shellBg: "#0e0b16",
    shellStrip: "#130f1d",
    footer: "#0f0c17",
    button: "#1d1830",
    buttonBorder: "#463963",
    primary: "#8c2f63",
    input: "#141020",
    inputBorder: "#463963",
    link: "#d9a6ff",
    linkHover: "#ff8fb3",
    accent: "#b23a63",
    highlight: "#241436",
    radius: "4px",
    shadow: "0 10px 30px rgba(0,0,0,0.6)",
    texture: "scanlines",
    textureOnTop: true,
  }),
  theme({
    id: "synthwave",
    name: "Synthwave",
    description:
      "Neon purple and electric pink over a cyan horizon line — 1984, predicted.",
    category: "Music",
    mode: "dark",
    page: "#12002b",
    pageImage:
      "radial-gradient(620px 340px at 78% 6%, rgba(97,247,255,0.22), transparent 60%), radial-gradient(700px 380px at 20% 0%, rgba(255,47,176,0.30), transparent 62%), linear-gradient(180deg, #1a0440 0%, #12002b 55%, #0b0018 100%)",
    text: "#fdf0ff",
    muted: "#bda6d6",
    surface: "#1d0340",
    surfaceAlt: "#26084f",
    border: "#7a3fd0",
    nav: "#2a0a4f",
    titleBar: "#ff2fb0",
    titleBarImage: "linear-gradient(90deg, #ff2fb0 0%, #b06bff 55%, #61f7ff 100%)",
    shellBg: "#170335",
    shellStrip: "#1d0440",
    footer: "#1a0438",
    button: "#2b0a54",
    buttonBorder: "#8f52e0",
    primary: "#ff2fb0",
    input: "#1c0340",
    inputBorder: "#8f52e0",
    link: "#61f7ff",
    linkHover: "#ffd166",
    accent: "#b06bff",
    highlight: "#33105c",
    radius: "6px",
    shadow: "0 0 20px rgba(255,47,176,0.30)",
    texture: "grid",
    textureOnTop: true,
  }),
  theme({
    id: "ravecore",
    name: "Ravecore",
    description:
      "Electric lime, hot pink and cyan at 4am — dark room, bright lasers.",
    category: "Music",
    mode: "dark",
    page: "#07090a",
    pageImage:
      "radial-gradient(520px 300px at 16% 0%, rgba(182,255,47,0.22), transparent 60%), radial-gradient(560px 320px at 86% 10%, rgba(255,47,160,0.26), transparent 62%), linear-gradient(180deg, #0a0f0c 0%, #050706 100%)",
    text: "#f2fff0",
    muted: "#aacdad",
    surface: "#0f1410",
    surfaceAlt: "#151b16",
    border: "#3f7a4a",
    nav: "#12291a",
    titleBar: "#b6ff2f",
    titleBarImage: "linear-gradient(90deg, #b6ff2f 0%, #61f7ff 55%, #ff2fa0 100%)",
    shellBg: "#0b110d",
    shellStrip: "#101711",
    footer: "#0c120e",
    button: "#1b2a1c",
    buttonBorder: "#4f9a5c",
    primary: "#ff2fa0",
    input: "#0f1712",
    inputBorder: "#4f9a5c",
    link: "#7bffb0",
    linkHover: "#ffd166",
    accent: "#b6ff2f",
    highlight: "#1a2c1c",
    radius: "8px",
    shadow: "0 0 18px rgba(182,255,47,0.26)",
    texture: "grid",
    textureOnTop: true,
  }),

  /* ------------------------------- Dreamy -------------------------------- */
  theme({
    id: "kawaii-internet",
    name: "Kawaii Internet",
    description:
      "Pastel pink, lavender and soft blue on very round panels — friendly and cute.",
    category: "Dreamy",
    mode: "light",
    page: "#fff0f8",
    pageImage:
      "radial-gradient(540px 300px at 18% 0%, rgba(255,255,255,0.9), transparent 60%), radial-gradient(560px 320px at 84% 8%, rgba(169,216,255,0.5), transparent 62%), linear-gradient(160deg, #fff6fb 0%, #ffeaf6 55%, #efeaff 100%)",
    text: "#3d2b3a",
    muted: "#7c5f75",
    surface: "#ffffff",
    surfaceAlt: "#fff5fa",
    border: "#ffd0e8",
    nav: "#ff9ecf",
    titleBar: "#c9a7ff",
    titleBarImage: "linear-gradient(90deg, #ffc2e2 0%, #c9a7ff 55%, #a9d8ff 100%)",
    shellBg: "#fffafd",
    shellStrip: "#fff0f8",
    footer: "#ffe9f4",
    button: "#ffeaf6",
    buttonBorder: "#f2b6d8",
    primary: "#ff5fa8",
    input: "#ffffff",
    inputBorder: "#f2b6d8",
    link: "#bd2f85",
    linkHover: "#7a5bd6",
    accent: "#a9d8ff",
    highlight: "#fff5cc",
    radius: "18px",
    shadow: "0 8px 22px rgba(255,95,168,0.20)",
    texture: "dots",
    textureOnTop: true,
  }),
  theme({
    id: "dreamcore",
    name: "Dreamcore",
    description:
      "Surreal lilac, mint and peach gradients with the soft-focus of a half-remembered dream.",
    category: "Dreamy",
    mode: "light",
    page: "#e8e2ff",
    pageImage:
      "radial-gradient(600px 340px at 78% 0%, rgba(247,183,196,0.55), transparent 62%), radial-gradient(560px 320px at 10% 8%, rgba(154,215,200,0.55), transparent 62%), linear-gradient(165deg, #f2eeff 0%, #e8e2ff 50%, #f7ecf4 100%)",
    text: "#2b2440",
    muted: "#625a80",
    surface: "#fbf9ff",
    surfaceAlt: "#f0ecff",
    border: "#c9c0ea",
    nav: "#7f6fd6",
    titleBar: "#9ad7c8",
    titleBarImage: "linear-gradient(90deg, #bde8dc 0%, #9ad7c8 52%, #b9a6ef 100%)",
    shellBg: "#f7f4ff",
    shellStrip: "#eeebff",
    footer: "#ece8ff",
    button: "#f1edff",
    buttonBorder: "#b3a8dd",
    primary: "#8f7ae0",
    input: "#ffffff",
    inputBorder: "#b3a8dd",
    link: "#6b4bb8",
    linkHover: "#d1669e",
    accent: "#f7b7c4",
    highlight: "#fdf3ff",
    radius: "16px",
    shadow: "0 10px 28px rgba(127,111,214,0.22)",
    blur: "8px",
  }),
  theme({
    id: "fairycore",
    name: "Fairycore",
    description:
      "Sage green, lavender and warm cream with a whisper of woodland sparkle.",
    category: "Dreamy",
    mode: "light",
    page: "#f2f6e8",
    pageImage:
      "radial-gradient(560px 320px at 80% 0%, rgba(217,194,240,0.5), transparent 62%), radial-gradient(520px 300px at 12% 6%, rgba(255,255,255,0.85), transparent 60%), linear-gradient(170deg, #f7fbef 0%, #f2f6e8 50%, #e8f0dd 100%)",
    text: "#26301f",
    muted: "#5c6b50",
    surface: "#fffef8",
    surfaceAlt: "#f2f7ea",
    border: "#c3d3b0",
    nav: "#6b8f5a",
    titleBar: "#b9a7e0",
    titleBarImage: "linear-gradient(90deg, #cfe3b4 0%, #b9a7e0 55%, #d9c2f0 100%)",
    shellBg: "#fbfdf5",
    shellStrip: "#eff5e6",
    footer: "#edf4e2",
    button: "#f0f6e6",
    buttonBorder: "#adc19a",
    primary: "#7d5fb0",
    input: "#ffffff",
    inputBorder: "#adc19a",
    link: "#4f7a3a",
    linkHover: "#a06fc4",
    accent: "#d9c2f0",
    highlight: "#fbf7d1",
    radius: "14px",
    shadow: "0 8px 22px rgba(125,95,176,0.18)",
    texture: "dots",
    textureOnTop: true,
  }),
  theme({
    id: "coquette",
    name: "Coquette",
    description:
      "Dusty pink and ivory with fine borders — delicate, ribboned and precise.",
    category: "Dreamy",
    mode: "light",
    page: "#fdf1f0",
    pageImage:
      "radial-gradient(560px 300px at 24% 0%, rgba(255,255,255,0.95), transparent 60%), linear-gradient(165deg, #fffaf8 0%, #fdf1f0 50%, #f7e4e2 100%)",
    text: "#3a2a2c",
    muted: "#7a5b60",
    surface: "#fffdfc",
    surfaceAlt: "#fdf0ee",
    border: "#edcdc6",
    nav: "#b4707a",
    titleBar: "#e3aab3",
    titleBarImage: "linear-gradient(90deg, #f6d3d8 0%, #e3aab3 52%, #c98f9c 100%)",
    shellBg: "#fffaf9",
    shellStrip: "#fbefed",
    footer: "#f9eae8",
    button: "#fbeceb",
    buttonBorder: "#ddaeb4",
    primary: "#c06b78",
    input: "#ffffff",
    inputBorder: "#ddaeb4",
    link: "#b4344f",
    linkHover: "#7a5b8f",
    accent: "#f2c4cc",
    highlight: "#fdeff2",
    radius: "12px",
    shadow: "0 6px 18px rgba(180,52,79,0.14)",
    // delicate serif for the ribbon-and-lace mood
    font: "Georgia, 'Times New Roman', serif",
  }),
  theme({
    id: "angelcore",
    name: "Angelcore",
    description:
      "Ivory, pale blue and soft gold light — luminous, airy and ethereal.",
    category: "Dreamy",
    mode: "light",
    page: "#f7faff",
    pageImage:
      "radial-gradient(600px 320px at 76% 0%, rgba(232,200,116,0.30), transparent 62%), radial-gradient(560px 320px at 14% 6%, rgba(255,255,255,0.95), transparent 60%), linear-gradient(170deg, #ffffff 0%, #f2f7ff 55%, #fdf6e6 100%)",
    text: "#26303f",
    muted: "#5f6d80",
    surface: "#ffffff",
    surfaceAlt: "#f2f7ff",
    border: "#d5e2f2",
    nav: "#7f9fd0",
    titleBar: "#ecd9a8",
    titleBarImage: "linear-gradient(90deg, #f7ecd0 0%, #ecd9a8 52%, #bcd4f2 100%)",
    shellBg: "#fdfeff",
    shellStrip: "#eef4fd",
    footer: "#eaf1fb",
    button: "#eef4fd",
    buttonBorder: "#b8cde8",
    primary: "#a8842f",
    input: "#ffffff",
    inputBorder: "#b8cde8",
    link: "#2f6fb8",
    linkHover: "#a8842f",
    accent: "#e8c874",
    highlight: "#fdf6e3",
    radius: "14px",
    shadow: "0 10px 26px rgba(168,132,47,0.16)",
    blur: "6px",
  }),
  theme({
    id: "rainbow-pop",
    name: "Rainbow Pop",
    description:
      "A full coordinated spectrum across tidy panels — bright, but never loud to read.",
    category: "Dreamy",
    mode: "light",
    page: "#fffdf5",
    pageImage:
      "linear-gradient(180deg, rgba(255,59,107,0.16) 0 22%, rgba(255,171,46,0.16) 22% 40%, rgba(53,196,107,0.16) 40% 58%, rgba(42,140,255,0.16) 58% 78%, rgba(139,92,246,0.16) 78% 100%), linear-gradient(180deg, #fffdf8 0%, #fff8f0 100%)",
    text: "#211a2b",
    muted: "#5c5570",
    surface: "#ffffff",
    surfaceAlt: "#fff8f0",
    border: "#d8d0f0",
    nav: "#5b2fbf",
    titleBar: "#8b5cf6",
    titleBarImage: "linear-gradient(90deg, #ff3b6b 0%, #ffab2e 26%, #35c46b 52%, #2a8cff 76%, #8b5cf6 100%)",
    shellBg: "#fffefb",
    shellStrip: "#f8f2ff",
    footer: "#f4eefc",
    button: "#f4f0ff",
    buttonBorder: "#b9aae8",
    primary: "#e0296b",
    input: "#ffffff",
    inputBorder: "#b9aae8",
    link: "#1f6fd0",
    linkHover: "#d62d7a",
    accent: "#35c46b",
    highlight: "#fff3c4",
    radius: "12px",
    shadow: "0 6px 20px rgba(139,92,246,0.20)",
  }),
  theme({
    id: "bubblegum-gloss",
    name: "Bubblegum Gloss",
    description:
      "Hot pink and pastel blue with lacquered buttons and very round corners.",
    category: "Dreamy",
    mode: "light",
    page: "#fff2fb",
    pageImage:
      "radial-gradient(520px 300px at 22% 0%, rgba(255,255,255,0.95), transparent 58%), radial-gradient(560px 320px at 86% 10%, rgba(127,214,255,0.55), transparent 62%), linear-gradient(160deg, #fff8fd 0%, #ffe6f7 55%, #e9f6ff 100%)",
    text: "#3a1030",
    muted: "#7d4a6c",
    surface: "#ffffff",
    surfaceAlt: "#fdf0f8",
    border: "#ffb8e0",
    nav: "#ff4fa8",
    titleBar: "#7fd6ff",
    titleBarImage: "linear-gradient(180deg, #c6ecff 0%, #7fd6ff 48%, #4aa8d8 100%)",
    shellBg: "#fff8fd",
    shellStrip: "#ffeef9",
    footer: "#ffe9f7",
    button: "#ffe6f6",
    buttonBorder: "#ff9ed6",
    primary: "#ff3d9a",
    input: "#ffffff",
    inputBorder: "#ff9ed6",
    link: "#c81f7a",
    linkHover: "#0aa3d1",
    accent: "#8fe3ff",
    highlight: "#fff0c9",
    radius: "20px",
    shadow: "0 10px 26px rgba(255,79,168,0.22)",
    blur: "8px",
  }),
  theme({
    id: "starry-night",
    name: "Starry Night",
    description:
      "Midnight blue and violet with a faint field of stars behind quiet panels.",
    category: "Dreamy",
    mode: "dark",
    page: "#060b1c",
    pageImage:
      "radial-gradient(560px 320px at 20% -6%, rgba(111,140,245,0.30), transparent 62%), radial-gradient(520px 300px at 86% 8%, rgba(167,139,250,0.24), transparent 62%), linear-gradient(180deg, #0a1230 0%, #05081a 100%)",
    text: "#eaf1ff",
    muted: "#a9b8da",
    surface: "#0d1530",
    surfaceAlt: "#121b3d",
    border: "#2f3f70",
    nav: "#0a1230",
    titleBar: "#2a3f8f",
    titleBarImage: "linear-gradient(90deg, #3b52b8 0%, #2a3f8f 52%, #6f4fc0 100%)",
    shellBg: "#081026",
    shellStrip: "#0c1533",
    footer: "#091129",
    button: "#16224a",
    buttonBorder: "#3f4f8f",
    primary: "#6f8cf5",
    input: "#0d1633",
    inputBorder: "#3f4f8f",
    link: "#9fc6ff",
    linkHover: "#d8b4fe",
    accent: "#a78bfa",
    highlight: "#1b2450",
    radius: "10px",
    shadow: "0 12px 32px rgba(4,8,26,0.7)",
    texture: "pixel",
    textureOnTop: true,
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
