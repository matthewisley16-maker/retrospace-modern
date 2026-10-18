/**
 * Pixel-art decorations.
 *
 * Profile decorations used to be emoji glyphs, which render differently on
 * every machine and look nothing like the rest of a RetroSpace page. These are
 * drawn here instead: each sprite is a 16x16 grid of hand-placed pixels, turned
 * into a self-contained SVG data URI. The art is therefore identical
 * everywhere, stays crisp at any size (see `image-rendering: pixelated` on
 * `.ms-deco-pixel`), and needs no network request or extra file.
 *
 * Palette letters, used the same way in every sprite:
 *   . transparent   o outline   d shadow   b base   l light
 *   w highlight (white) plus a few per-sprite accents (p pink, y gold,
 *   g/h greens, n body, k dark) that each sprite names in its own palette.
 *
 * A decoration stores either a sprite id or one of the emoji glyphs older
 * themes were saved with; both resolve through `pixelDecorFor`.
 */

const SIZE = 16;

type Sprite = {
  id: string;
  label: string;
  /** Exactly 16 rows of 16 palette letters. */
  art: string[];
  palette: Record<string, string>;
};

/* ------------------------------------------------------------------ */
/*  The sprite set                                                     */
/* ------------------------------------------------------------------ */

const SPIRITS: Sprite[] = [
  {
    id: "heart",
    label: "pixel heart",
    palette: {
      o: "#4a0d20",
      d: "#a0143a",
      b: "#e63e63",
      l: "#ff9dc0",
      w: "#ffd6e0",
    },
    art: [
      "................",
      "................",
      "...ooo....ooo...",
      "..obbbo..obbbo..",
      ".obbbbboobbbbbo.",
      ".olbbbbbbbbbbdo.",
      ".olbbbbbbbbbbdo.",
      ".obbbbbbbbbbbdo.",
      "..obbbbbbbbbdo..",
      "...obbbbbbbdo...",
      "....obbbbbdo....",
      ".....obbbdo.....",
      "......obdo......",
      ".......oo.......",
      "................",
      "................",
    ],
  },
  {
    id: "nite",
    label: "black pixel heart",
    palette: {
      o: "#050509",
      d: "#23232f",
      b: "#3f3f58",
      l: "#9a9ac0",
      w: "#c9c9e6",
    },
    art: [
      "................",
      "................",
      "...ooo....ooo...",
      "..obbbo..obbbo..",
      ".obbbbboobbbbbo.",
      ".olbbbbbbbbbbdo.",
      ".olbbbbbbbbbbdo.",
      ".obbbbbbbbbbbdo.",
      "..obbbbbbbbbdo..",
      "...obbbbbbbdo...",
      "....obbbbbdo....",
      ".....obbbdo.....",
      "......obdo......",
      ".......oo.......",
      "................",
      "................",
    ],
  },
  {
    id: "star",
    label: "pixel star",
    palette: {
      o: "#6b3d02",
      d: "#d98610",
      b: "#ffc93c",
      l: "#fff1a8",
      w: "#fffbe0",
    },
    art: [
      "................",
      ".......oo.......",
      "......olbo......",
      "......obbo......",
      ".....oolbboo....",
      ".oooooobbbboooo.",
      ".obllbbbbbbbddo.",
      "..obllbbbbbddo..",
      "...obllbbbddo...",
      "...obllbbbddo...",
      "...obllbbbddo...",
      "..obllbbbbbddo..",
      "..obbo....obdo..",
      "..oo........oo..",
      "................",
      "................",
    ],
  },
  {
    id: "sparkle",
    label: "pixel sparkle",
    palette: {
      o: "#6b4e03",
      d: "#e0a92e",
      b: "#ffe066",
      l: "#fffbd6",
      w: "#ffffff",
    },
    art: [
      "................",
      "................",
      ".......oo.......",
      "......olbo......",
      "......obbo......",
      "..oo..obbo..oo..",
      ".olboobbbbooblo.",
      ".obbbbbbbbbbbdo.",
      ".obbbbbbbbbbddo.",
      "..oo..obbdo..oo.",
      "......obbo......",
      "......obdo......",
      ".......oo.......",
      "................",
      "................",
      "................",
    ],
  },
  {
    id: "moon",
    label: "pixel moon",
    palette: {
      o: "#6b5510",
      d: "#d9b84a",
      b: "#ffe9a0",
      l: "#fff8cf",
      w: "#ffffff",
    },
    art: [
      "................",
      ".....oooo.......",
      "...oollbboo.....",
      "..olllbbbbbo....",
      "..olbbbbbbbo....",
      ".olbbbbbbbo.....",
      ".olbbbbbbo......",
      ".olbbbbbo.......",
      ".olbbbbbo.......",
      ".olbbbbbo.......",
      ".olbbbbbo.......",
      ".olbbbbbbo......",
      "..olbbbbbbo.....",
      "...oolbbbbo.....",
      ".....ooooo......",
      "................",
    ],
  },
  {
    id: "cloud",
    label: "pixel cloud",
    palette: {
      o: "#2f4a66",
      d: "#a9c3dc",
      b: "#e8f1fa",
      l: "#ffffff",
      w: "#ffffff",
    },
    art: [
      "................",
      "................",
      ".......ooo......",
      ".....oolbbdo....",
      "....olbbbbbdo...",
      "..ooolbbbbbbdo..",
      ".olbbbbbbbbbbdo.",
      ".obbbbbbbbbbbdo.",
      ".obbbbbbbbbbbdo.",
      ".obbbbbbbbbbbdo.",
      "..obbbbbbbbbdo..",
      "...oooooooooo...",
      "................",
      "................",
      "................",
      "................",
    ],
  },
  {
    id: "flower",
    label: "pixel blossom",
    palette: {
      o: "#5a1633",
      d: "#c2336b",
      b: "#ff9dc0",
      l: "#ffd6e7",
      y: "#ffd24a",
      w: "#fff6c8",
    },
    art: [
      "................",
      "................",
      ".......oo.......",
      "......obbo......",
      "......obbo......",
      "..oo..obbo..oo..",
      ".obboobbbboobbo.",
      ".obbbbbbbbbbbbo.",
      ".obbbbyyyybbbbo.",
      "..obbbyywybbbo..",
      ".obbbbbbbbbbbbo.",
      ".obboobbbboobbo.",
      "..oo..obbo..oo..",
      "......obbo......",
      ".......oo.......",
      "................",
    ],
  },
  {
    id: "leaf",
    label: "pixel leaf",
    palette: {
      o: "#12331d",
      g: "#2f7d46",
      h: "#8fe0a4",
    },
    art: [
      "................",
      "...........ooo..",
      ".........oohhho.",
      "........ohhhhho.",
      ".......ohhhgho..",
      "......ohhhgho...",
      ".....ohhhgho....",
      "....ohhhgho.....",
      "...ohhhgho......",
      "..ohhhgho.......",
      "..ohhgho........",
      "..ohgho.........",
      "..oohoo.........",
      "...ooo..........",
      "................",
      "................",
    ],
  },
  {
    id: "bfly",
    label: "pixel butterfly",
    palette: {
      o: "#2a1a4a",
      d: "#4b32c0",
      b: "#7c5cff",
      l: "#c9b6ff",
      w: "#ffe9a3",
      n: "#332a4a",
    },
    art: [
      "................",
      "..o..........o..",
      "..oo........oo..",
      ".obbo......obbo.",
      ".obbbo....obbbo.",
      ".obbbbo..obbbbo.",
      ".obwbbboobbbwbo.",
      ".obbbbbnnbbbbbo.",
      "..obbbbnnbbbbo..",
      "...obbboobbbbo..",
      "...obbboobbbbo..",
      "....obbnnbbo....",
      "....obbbbbbo....",
      ".....oo..oo.....",
      "................",
      "................",
    ],
  },
  {
    id: "bolt",
    label: "pixel bolt",
    palette: {
      o: "#6b4700",
      d: "#d98a12",
      b: "#ffd23c",
      l: "#fff6bf",
      w: "#ffffff",
    },
    art: [
      "................",
      ".........ooo....",
      "........olbo....",
      ".......olbbo....",
      "......olbbo.....",
      ".....olbbo......",
      "....olbbbbooo...",
      "...olbbbbbdo....",
      "...oobbbbbdo....",
      "......olbdo.....",
      ".....olbdo......",
      "....olbdo.......",
      "...olbbo........",
      "..olbbo.........",
      "..oooo..........",
      "................",
    ],
  },
  {
    id: "skull",
    label: "pixel skull",
    palette: {
      o: "#16161c",
      d: "#a8a8b8",
      b: "#e6e6ee",
      l: "#ffffff",
      k: "#2a2a33",
    },
    art: [
      "................",
      ".....oooooo.....",
      "...oobbbbbboo...",
      "..obbbbbbbbbbo..",
      "..obllbbbbbldo..",
      "..obkkbbbbkkdo..",
      "..obkkbbbbkkdo..",
      "..obbbbbbbbbdo..",
      "..obbbkkkkbbdo..",
      "...obbbbbbdo....",
      "....obbbbdo.....",
      "....obkkkbdo....",
      "....obkbkbdo....",
      ".....oooooo.....",
      "................",
      "................",
    ],
  },
  {
    id: "invader",
    label: "pixel invader",
    palette: {
      o: "#08210f",
      b: "#54e08a",
      l: "#b6ffcf",
      d: "#2ba05f",
      k: "#0a2416",
    },
    art: [
      "................",
      "..oo........oo..",
      "...oo......oo...",
      "..obboooooobbo..",
      "..obbbbbbbbbbo..",
      ".obkkbbbbbbkkbo.",
      ".obkkbbbbbbkkbo.",
      ".obbbbbbbbbbbbo.",
      ".obbbbbbbbbbbdo.",
      "..obbbbbbbbbbo..",
      "...obbboobbbo...",
      "...obbo..obbo...",
      "...oo......oo...",
      "................",
      "................",
      "................",
    ],
  },
  {
    id: "bow",
    label: "pixel bow",
    palette: {
      o: "#5c1030",
      d: "#c72e70",
      b: "#ff5f9e",
      l: "#ffb6d4",
      w: "#fff0f6",
      n: "#e84586",
    },
    art: [
      "................",
      "................",
      ".oooo......oooo.",
      ".obboo....oobbo.",
      ".obbbbo..obbbbo.",
      "..obbbboobbbbo..",
      "...obbbnnbbbo...",
      "....obwwbbo.....",
      ".....owwwo......",
      "....obboobbo....",
      "...obbo..obbo...",
      "..obbo....obbo..",
      "..obo......obo..",
      "..ooo......ooo..",
      "................",
      "................",
    ],
  },
  {
    id: "berry",
    label: "pixel strawberry",
    palette: {
      o: "#4a0a1a",
      d: "#8f1030",
      b: "#d62f4f",
      l: "#ff8fa8",
      w: "#ffe9a3",
      g: "#2f7d46",
      h: "#8fe0a4",
    },
    art: [
      "................",
      "................",
      "......oooo......",
      "....oohhhhoo....",
      "..oohhgggghhoo..",
      ".ohhhbbbbbbhhho.",
      ".oobbbbbbbbbboo.",
      "..obllbbbbbbbo..",
      "..obbbbbwbbbbo..",
      "..obwbbbbbbwbo..",
      "..obbbbbbbbbbo..",
      "...obwbbbbwbo...",
      "...obbbbbbbbo...",
      "....obbbbbbo....",
      ".....oooooo.....",
      "................",
    ],
  },
  {
    id: "phones",
    label: "pixel headphones",
    palette: {
      o: "#121218",
      d: "#33334a",
      b: "#4a4a63",
      l: "#8d86a8",
      w: "#ffd6e0",
    },
    art: [
      "................",
      "................",
      "......oooo......",
      ".....oobboo.....",
      "....oobbbboo....",
      "...oobboobboo...",
      "...obo....obo...",
      "..obo......obo..",
      "..obo......obo..",
      ".olbbo....obbbo.",
      ".olbbbo..obbbbo.",
      ".olbbbo..obbbbo.",
      ".obbbo....obbbo.",
      "..ooo......ooo..",
      "................",
      "................",
    ],
  },
  {
    id: "tape",
    label: "pixel cassette",
    palette: {
      o: "#16161c",
      d: "#2e2e3c",
      b: "#5a5a72",
      l: "#9a9ab8",
      y: "#ffe066",
      w: "#fffbd6",
    },
    art: [
      "................",
      "..oooooooooooo..",
      "..ollllllllllo..",
      "..obbbbbbbbbbo..",
      "..obddddddddbo..",
      "..obdwwddwwdbo..",
      "..obdwwddwwdbo..",
      "..obddddddddbo..",
      "..obbbbbbbbbbo..",
      "..obyyyyyyyybo..",
      "..obyyyyyyyybo..",
      "..obbbbbbbbbbo..",
      "..oooooooooooo..",
      "................",
      "................",
      "................",
    ],
  },
  {
    id: "stick",
    label: "pixel joystick",
    palette: {
      o: "#12121a",
      d: "#33334a",
      b: "#4a4a63",
      l: "#8d8da0",
      r: "#e63e63",
      w: "#ffb6c8",
    },
    art: [
      "................",
      ".....oooooo.....",
      "....obbbbboo....",
      "...obllbbbbo....",
      "...obbbbbbbo....",
      "...obbbbbbdo....",
      "....obbbbdo.....",
      ".....oooo.......",
      ".......oo.......",
      ".......oo.......",
      "......oooo......",
      "....oooooooo....",
      "..oobbbbbbbboo..",
      ".oblllllllllbo..",
      ".obbbbbbbbbbdo..",
      "..oooooooooooo..",
    ],
  },
  {
    id: "gem",
    label: "pixel gem",
    palette: {
      o: "#1d2340",
      d: "#3b4a8c",
      b: "#6f8cff",
      l: "#cfe0ff",
      w: "#ffffff",
    },
    art: [
      "................",
      "................",
      "................",
      "...oooooooooo...",
      "..olllllllllbo..",
      "..obbbbbbbbbdo..",
      "...obbbbbbbdo...",
      "....obbbbbdo....",
      ".....obbbdo.....",
      "......obdo......",
      ".......oo.......",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
  },
  {
    id: "note",
    label: "pixel music note",
    palette: {
      o: "#1a1030",
      d: "#4b2a8c",
      b: "#a97bff",
      l: "#d9c2ff",
      w: "#ffffff",
    },
    art: [
      "................",
      ".......oooooo...",
      ".......olbbbbo..",
      ".......olbbbo...",
      ".......ollo.....",
      ".......obo......",
      ".......obo......",
      ".......obo......",
      ".......obo......",
      "....oooobo......",
      "...obbbbbbo.....",
      "..obllbbbbbo....",
      "..obbbbbbbbo....",
      "...obbbbbbo.....",
      "....oooooo......",
      "................",
    ],
  },
  {
    id: "clip",
    label: "pixel paperclip",
    palette: {
      o: "#2a2a33",
      d: "#7c8698",
      b: "#b0b8c9",
      l: "#ffffff",
    },
    art: [
      "................",
      "...ooooo........",
      "..olbbboo.......",
      "..olo..oboo.....",
      "..olo...obo.....",
      "..obo...obo.....",
      "..obo...obo.....",
      "..obo...obo.....",
      "..obo...obo.....",
      "..obo...obbo....",
      "..obo....obo....",
      "..obo....obo....",
      "..obbo...obbbo..",
      "...obboooobbo...",
      "....oooooooo....",
      "................",
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Rasteriser                                                         */
/* ------------------------------------------------------------------ */

/** Merges same-coloured pixels into row runs, keeping the data URI small. */
function toSvg(art: string[], palette: Record<string, string>) {
  const pixels = art.map((row) => row.padEnd(SIZE, ".").slice(0, SIZE));
  const parts: string[] = [];
  for (let y = 0; y < pixels.length; y += 1) {
    let x = 0;
    while (x < SIZE) {
      const char = pixels[y][x];
      const color = palette[char];
      if (!color) {
        x += 1;
        continue;
      }
      let run = 1;
      while (x + run < SIZE && pixels[y][x + run] === char) run += 1;
      parts.push(
        `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`,
      );
      x += run;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${pixels.length}" viewBox="0 0 ${SIZE} ${pixels.length}" shape-rendering="crispEdges">${parts.join("")}</svg>`;
}

export type PixelDecor = {
  /** Also the stored value, so it has to stay short (see `pixelDecorFor`). */
  id: string;
  label: string;
  /** Self-contained SVG data URI — no network request, no extra file. */
  src: string;
  width: number;
  height: number;
};

const cache = new Map<string, PixelDecor>();

function build(sprite: Sprite): PixelDecor {
  const cached = cache.get(sprite.id);
  if (cached) return cached;
  const height = sprite.art.length;
  const decor: PixelDecor = {
    id: sprite.id,
    label: sprite.label,
    src: `data:image/svg+xml,${encodeURIComponent(toSvg(sprite.art, sprite.palette))}`,
    width: SIZE,
    height,
  };
  cache.set(sprite.id, decor);
  return decor;
}

const BY_ID = new Map(SPIRITS.map((sprite) => [sprite.id, sprite]));

/** The decorations offered in the editor, in a deliberate order. */
export const PIXEL_DECORATIONS: PixelDecor[] = [
  "heart",
  "sparkle",
  "star",
  "moon",
  "flower",
  "leaf",
  "bfly",
  "bolt",
  "invader",
  "skull",
  "bow",
  "berry",
  "gem",
  "cloud",
  "tape",
  "note",
  "phones",
  "stick",
  "clip",
  "nite",
].map((id) => build(BY_ID.get(id) as Sprite));

/** The emoji glyphs older themes were saved with, mapped onto the sprite set. */
const EMOJI_ALIASES: Record<string, string> = {
  "💖": "heart",
  "💗": "heart",
  "❤": "heart",
  "♥": "heart",
  "🖤": "nite",
  "⭐": "star",
  "🌟": "star",
  "✨": "sparkle",
  "💫": "sparkle",
  "🌙": "moon",
  "☁": "cloud",
  "🌈": "cloud",
  "🌸": "flower",
  "💮": "flower",
  "🌹": "flower",
  "🥀": "flower",
  "🌿": "leaf",
  "🍃": "leaf",
  "🦋": "bfly",
  "🦇": "moon",
  "⚡": "bolt",
  "☠": "skull",
  "💀": "skull",
  "👾": "invader",
  "🕹": "stick",
  "🎮": "stick",
  "🎧": "phones",
  "🎸": "phones",
  "🎀": "bow",
  "🍓": "berry",
  "🍒": "berry",
  "💎": "gem",
  "🎵": "note",
  "🎶": "note",
  "🧷": "clip",
  "📎": "clip",
  "✂": "clip",
  "🖍": "star",
  "🧚": "sparkle",
};

/**
 * The pixel art for a stored decoration value.
 *
 * A decoration saved from the shelf stores the sprite id itself, and one saved
 * before the shelf existed stores an emoji glyph. Both resolve here, so nothing
 * has to be re-saved to turn into pixel art. Ids are deliberately short words:
 * theme settings normalise every decoration value to a handful of characters
 * (that cap was written for emoji), and a longer token would be cut in half on
 * its way through the database.
 */
export function pixelDecorFor(value: string): PixelDecor | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  // an id is a short lowercase word; anything else (a picture URL, for example)
  // is not this shelf's business
  const sprite = /^[a-z]{3,8}$/.test(text)
    ? BY_ID.get(text)
    : // emoji are usually stored with a variation selector, which the table omits
      BY_ID.get(EMOJI_ALIASES[text.replace(/[\uFE0E\uFE0F]/g, "")] ?? "");
  return sprite ? build(sprite) : null;
}
