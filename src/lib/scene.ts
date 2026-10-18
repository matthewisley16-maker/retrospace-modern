export const ACCENTS = {
  rose: {
    label: "Rose",
    from: "#ff7a90",
    to: "#b3305c",
    solid: "#ff5c7a",
    soft: "rgba(255, 92, 122, 0.14)",
  },
  violet: {
    label: "Violet",
    from: "#c3aaff",
    to: "#6d4bc4",
    solid: "#b39bff",
    soft: "rgba(179, 155, 255, 0.14)",
  },
  acid: {
    label: "Acid",
    from: "#dff98d",
    to: "#71932a",
    solid: "#c9f25c",
    soft: "rgba(201, 242, 92, 0.13)",
  },
  ice: {
    label: "Ice",
    from: "#a8e3fa",
    to: "#3f7fa8",
    solid: "#8bd6f5",
    soft: "rgba(139, 214, 245, 0.13)",
  },
  ember: {
    label: "Ember",
    from: "#f8bd8d",
    to: "#a8502f",
    solid: "#f2a06b",
    soft: "rgba(242, 160, 107, 0.14)",
  },
  cyan: {
    label: "Cyan",
    from: "#8ff0dd",
    to: "#1f7d72",
    solid: "#5eead4",
    soft: "rgba(94, 234, 212, 0.13)",
  },
} as const;

export type AccentKey = keyof typeof ACCENTS;

export function accentOf(key?: string | null) {
  return ACCENTS[(key ?? "rose") as AccentKey] ?? ACCENTS.rose;
}

export const SCENES = [
  { key: "emo", label: "Emo", glyph: "†", blurb: "black eyeliner, louder feelings" },
  { key: "scene", label: "Scene", glyph: "✦", blurb: "glitter, hairspray, camera flash" },
  { key: "goth", label: "Goth", glyph: "♰", blurb: "velvet, bats, moonlight" },
  { key: "punk", label: "Punk", glyph: "⚡", blurb: "basements and broken amps" },
  { key: "popPunk", label: "Pop punk", glyph: "♡", blurb: "sad lyrics, happy choruses" },
  { key: "metal", label: "Metal", glyph: "☠", blurb: "chains, riffs, zero apologies" },
  { key: "indie", label: "Indie", glyph: "◌", blurb: "zines and cassette hiss" },
  { key: "cyber", label: "Cyber", glyph: "⌁", blurb: "chrome, static, after-hours" },
  { key: "grunge", label: "Grunge", glyph: "✖", blurb: "flannel, feedback, no rules" },
  { key: "prep", label: "Prep", glyph: "⚓", blurb: "polos, tennis, perfect hair" },
  { key: "skater", label: "Skater", glyph: "◬", blurb: "griptape and parking lots" },
  { key: "raver", label: "Raver", glyph: "✺", blurb: "glowsticks, 4am, kandi" },
  { key: "kawaii", label: "Kawaii", glyph: "♡", blurb: "pastel, bows, cute everything" },
  { key: "jrock", label: "J-rock", glyph: "★", blurb: "visual kei and import CDs" },
  { key: "hipHop", label: "Hip hop", glyph: "◈", blurb: "mixtapes, sneakers, block parties" },
  { key: "country", label: "Country", glyph: "❋", blurb: "trucks, boots, bonfires" },
  { key: "alt", label: "Alt", glyph: "⌖", blurb: "band tees, dyed hair, your own rules" },
  { key: "preppy", label: "Preppy", glyph: "⚓", blurb: "layered polos, tennis whites, neat hair" },
  { key: "y2k", label: "Y2K", glyph: "✧", blurb: "frosted lips, tiny glasses, chrome everything" },
  { key: "egirl", label: "E-girl", glyph: "♡", blurb: "cargo skirts, blush, chunky headphones" },
  { key: "mallgoth", label: "Mall goth", glyph: "⛧", blurb: "tripp pants, band posters, food court" },
  { key: "cottagecore", label: "Cottagecore", glyph: "❀", blurb: "gingham, jam jars, slow afternoons" },
  { key: "darkAcademia", label: "Dark academia", glyph: "❦", blurb: "tweed, old books, candlelight" },
  { key: "softgrunge", label: "Soft grunge", glyph: "◍", blurb: "chokers, cardigans, blurry photos" },
] as const;

export type SceneKey = (typeof SCENES)[number]["key"];

export function sceneOf(key?: string | null) {
  return SCENES.find((scene) => scene.key === key) ?? SCENES[0];
}

export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function timeAgo(timestamp: number) {
  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function memberSince(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export function plural(count: number, singular: string, pluralForm?: string) {
  return `${count} ${count === 1 ? singular : (pluralForm ?? `${singular}s`)}`;
}
