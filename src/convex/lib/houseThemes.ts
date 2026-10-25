import {
  PRESETS,
  buildThemeCss,
  defaultSettings,
  mergeSettings,
  normalizeSettings,
  type ThemeCategory,
  type ThemeSettings,
} from "./themeCore";

/**
 * The pre-built ("house") layouts that ship with the site.
 *
 * They are official starter layouts curated by the site itself, so they carry
 * a `curator` label instead of pretending to be written by a member: no fake
 * account owns them, and their like / favourite / install counters start at
 * zero and only move when real people use them.
 *
 * The settings come from the same PRESETS the editor offers, and every picture
 * is a real, openly licensed file hosted by Wikimedia Commons — each one keeps
 * its title, creator, licence and source link in `credits` so the credit
 * travels with the layout. Nothing here needs an API key: the file URLs are
 * public, and the editor can search Commons live without any credentials.
 */
export type HouseCredit = {
  url: string;
  title: string;
  creator: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

export type HouseDecoration = {
  kind: "emoji" | "image";
  value: string;
  x: number;
  y: number;
  size: number;
  rotate?: number;
  opacity?: number;
  animation?: "none" | "float" | "spin" | "sparkle";
};

export type HouseTheme = {
  /** Stable id used so re-seeding updates instead of duplicating. */
  key: string;
  name: string;
  description: string;
  category: ThemeCategory;
  tags: string[];
  /** Which editor preset the layout is built on. */
  presetId: string;
  background?: {
    url: string;
    repeat?: "repeat" | "repeat-x" | "repeat-y" | "no-repeat";
    size?: "auto" | "cover" | "contain";
    overlay?: number;
  };
  bannerUrl?: string;
  decorations?: HouseDecoration[];
  credits: HouseCredit[];
};

const commonsFile = (title: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title.replace(/ /g, "_"))}`;

/* ------------------------------------------------------------------ */
/*  Picture credits (Wikimedia Commons, openly licensed)               */
/* ------------------------------------------------------------------ */

const CREDIT = {
  lacePattern: {
    url: "https://upload.wikimedia.org/wikipedia/commons/2/2b/Decorative_textiles%3B_an_illustrated_book_on_coverings_for_furniture%2C_walls_and_floors%2C_including_damasks%2C_brocades_and_velvets%2C_tapestries%2C_laces%2C_embroideries%2C_chintzes%2C_cretones%2C_drapery_and_%2814598376198%29.jpg",
    title:
      "Decorative textiles: damasks, laces and velvets (scanned plates)",
    creator: "Internet Archive Book Images",
    license: "No known copyright restrictions",
    licenseUrl: "",
    sourceUrl: commonsFile(
      "Decorative textiles; an illustrated book on coverings for furniture, walls and floors, including damasks, brocades and velvets, tapestries, laces, embroideries, chintzes, cretones, drapery and (14598376198).jpg",
    ),
  },
  glitterTexture: {
    url: "https://upload.wikimedia.org/wikipedia/commons/5/5f/Free_rippled_glitter_magic_sparkle_water_texture_for_layers_Creative_Commons_%282987042594%29.jpg",
    title: "Rippled glitter sparkle texture",
    creator: "Pink Sherbet Photography",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: commonsFile(
      "Free rippled glitter magic sparkle water texture for layers Creative Commons (2987042594).jpg",
    ),
  },
  redRose: {
    url: "https://upload.wikimedia.org/wikipedia/commons/d/d7/Red_rose_with_black_background.jpg",
    title: "Red rose with black background",
    creator: "Laitche",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: commonsFile("Red rose with black background.jpg"),
  },
  damask: {
    url: "https://upload.wikimedia.org/wikipedia/commons/7/77/Fragment_of_damask_with_marriage_emblems_MET_DP152960.jpg",
    title: "Fragment of damask with marriage emblems",
    creator: "The Metropolitan Museum of Art",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    sourceUrl: commonsFile("Fragment of damask with marriage emblems MET DP152960.jpg"),
  },
  stainedGlass: {
    url: "https://upload.wikimedia.org/wikipedia/commons/8/80/Olsztyn_2023_056_Cathedral_Stained_Glass.jpg",
    title: "Olsztyn cathedral stained glass",
    creator: "Scotch Mist",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: commonsFile("Olsztyn 2023 056 Cathedral Stained Glass.jpg"),
  },
  butterflies: {
    url: "https://upload.wikimedia.org/wikipedia/commons/d/d1/Buckler_W_The_larv%C3%A6_of_the_British_butterflies_and_moths_PlateLXXX.jpg",
    title: "The larvae of the British butterflies and moths, plate LXXX",
    creator: "William Buckler",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: commonsFile(
      "Buckler W The larvæ of the British butterflies and moths PlateLXXX.jpg",
    ),
  },
  cherryBlossom: {
    url: "https://upload.wikimedia.org/wikipedia/commons/3/38/Cherry_blossom_buds_1.jpg",
    title: "Cherry blossom buds",
    creator: "W.carter",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: commonsFile("Cherry blossom buds 1.jpg"),
  },
  starryNight: {
    url: "https://upload.wikimedia.org/wikipedia/commons/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg",
    title: "The Starry Night",
    creator: "Vincent van Gogh",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: commonsFile("Van Gogh - Starry Night - Google Art Project.jpg"),
  },
  neonTokyo: {
    url: "https://upload.wikimedia.org/wikipedia/commons/d/dc/Colorful_neon_street_signs_in_Kabukich%C5%8D%2C_Shinjuku%2C_Tokyo.jpg",
    title: "Colourful neon street signs in Kabukichō, Shinjuku",
    creator: "Basile Morin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: commonsFile(
      "Colorful neon street signs in Kabukichō, Shinjuku, Tokyo.jpg",
    ),
  },
  graffiti: {
    url: "https://upload.wikimedia.org/wikipedia/commons/f/f8/Graffiti_Vinnytsia_2022_G1.jpg",
    title: "Graffiti wall, Vinnytsia",
    creator: "George Chernilevsky",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: commonsFile("Graffiti Vinnytsia 2022 G1.jpg"),
  },
  vinyl: {
    url: "https://upload.wikimedia.org/wikipedia/commons/b/b6/12in-Vinyl-LP-Record-Angle.jpg",
    title: "12 inch vinyl LP record",
    creator: "Evan-Amos",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: commonsFile("12in-Vinyl-LP-Record-Angle.jpg"),
  },
  cassette: {
    url: "https://upload.wikimedia.org/wikipedia/commons/4/4c/2023_Kaseta_magnetofonowa_i_minikaseta_%281%29.jpg",
    title: "Compact cassette and mini cassette",
    creator: "Jacek Halicki",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: commonsFile("2023 Kaseta magnetofonowa i minikaseta (1).jpg"),
  },
  lightning: {
    url: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Sheet_Lightning_over_Mt_Wellington.jpg",
    title: "Sheet lightning over Mount Wellington",
    creator: "JJ Harrison",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: commonsFile("Sheet Lightning over Mt Wellington.jpg"),
  },
  vintageWallpaper: {
    url: "https://upload.wikimedia.org/wikipedia/commons/e/ed/Poisson_et_algues%2C_papier_peint%3B_pigeon_et_pavots%2C_bordure_de_vitrail_%28Fish_seaweed_wallpaper%2C_pigeon_and_poppies%29_from_L%27animal_dans_la_d%C3%A9coration_%281897%29_by_M._P._Verneuil_%28Rawpixel%29.jpg",
    title: "Fish and seaweed wallpaper, 1897 (M. P. Verneuil)",
    creator: "rawpixel / M. P. Verneuil",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: commonsFile(
      "Poisson et algues, papier peint; pigeon et pavots, bordure de vitrail (Fish seaweed wallpaper, pigeon and poppies) from L'animal dans la décoration (1897) by M. P. Verneuil (Rawpixel).jpg",
    ),
  },
  checkerboard: {
    url: "https://upload.wikimedia.org/wikipedia/commons/9/92/Sheet_with_overall_checkerboard_pattern_Met_DP886562.jpg",
    title: "Sheet with overall checkerboard pattern",
    creator: "The Metropolitan Museum of Art",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    sourceUrl: commonsFile(
      "Sheet with overall checkerboard pattern Met DP886562.jpg",
    ),
  },
  mosaic: {
    url: "https://upload.wikimedia.org/wikipedia/commons/4/43/Mosaic%2C_polygonal_patterns%2C_vitreous%2C_colorful.jpg",
    title: "Mosaic with polygonal patterns, colourful",
    creator: "Yuri Ribeiro Sucupira",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: commonsFile("Mosaic, polygonal patterns, vitreous, colorful.jpg"),
  },
} satisfies Record<string, HouseCredit>;

export const CURATOR_NAME = "RetroSpace";

export const HOUSE_THEMES: HouseTheme[] = [
  {
    key: "house-classic-blue",
    name: "RetroSpace Classic Blue",
    description:
      "The plain 2006 default: steel blue header bars, white boxes, Verdana text. Start here if you want your page to look like everyone else's did.",
    category: "classic",
    tags: ["classic", "blue", "default", "2006"],
    presetId: "classic-blue",
    credits: [],
  },
  {
    key: "house-emo-heartbreak",
    name: "2006 Emo Heartbreak",
    description:
      "Black and dark red, tiled antique lace across the page and a single red rose on the banner. The classic breakup layout.",
    category: "emo",
    tags: ["emo", "black", "red", "lace", "2006"],
    presetId: "emo-2006",
    background: { url: CREDIT.lacePattern.url, repeat: "repeat", overlay: 55 },
    bannerUrl: CREDIT.redRose.url,
    decorations: [
      { kind: "emoji", value: "🖤", x: 92, y: 12, size: 22, animation: "float" },
    ],
    credits: [CREDIT.lacePattern, CREDIT.redRose],
  },
  {
    key: "house-pink-glitter",
    name: "Pink Glitter Sparkle",
    description:
      "Tiled glitter texture, hot pink headings and butterflies in the corners. Sandbox-safe glitter with none of the 2006 flash objects.",
    category: "glitter",
    tags: ["glitter", "pink", "butterflies", "sparkle"],
    presetId: "pink-glitter",
    background: { url: CREDIT.glitterTexture.url, repeat: "repeat", overlay: 25 },
    decorations: [
      { kind: "emoji", value: "🦋", x: 5, y: 18, size: 30, animation: "float" },
      { kind: "emoji", value: "💖", x: 88, y: 62, size: 26, animation: "sparkle" },
    ],
    credits: [CREDIT.glitterTexture],
  },
  {
    key: "house-goth-lace",
    name: "Gothic Velvet & Lace",
    description:
      "Cream damask woven over a deep red and black page with stained glass on the banner. Points for a matching music player skin.",
    category: "goth",
    tags: ["goth", "lace", "damask", "stained glass"],
    presetId: "goth-vampire",
    background: { url: CREDIT.damask.url, repeat: "repeat", overlay: 30 },
    bannerUrl: CREDIT.stainedGlass.url,
    decorations: [
      { kind: "emoji", value: "🥀", x: 8, y: 70, size: 24, animation: "float" },
    ],
    credits: [CREDIT.damask, CREDIT.stainedGlass],
  },
  {
    key: "house-neon-scene",
    name: "Kabukichō Neon Scene",
    description:
      "Mosaic tiles behind a wall of neon signs. Loud, colourful and completely unapologetic about it.",
    category: "scene",
    tags: ["scene", "neon", "mosaic", "tokyo"],
    presetId: "scene-neon",
    background: { url: CREDIT.mosaic.url, repeat: "repeat", overlay: 45 },
    bannerUrl: CREDIT.neonTokyo.url,
    decorations: [
      { kind: "emoji", value: "⚡", x: 90, y: 82, size: 26, animation: "sparkle" },
    ],
    credits: [CREDIT.mosaic, CREDIT.neonTokyo],
  },
  {
    key: "house-y2k-checker",
    name: "Y2K Checkerboard Cyber",
    description:
      "Checkerboard tiling, chrome blue text and a starburst in the corner — the future as imagined in 1999.",
    category: "y2k",
    tags: ["y2k", "checkerboard", "cyber", "chrome"],
    presetId: "y2k-cyber",
    background: { url: CREDIT.checkerboard.url, repeat: "repeat", overlay: 20 },
    decorations: [
      { kind: "emoji", value: "⭐", x: 6, y: 60, size: 28, animation: "spin" },
    ],
    credits: [CREDIT.checkerboard],
  },
  {
    key: "house-anime-butterflies",
    name: "Butterfly Plate Fanpage",
    description:
      "A public domain plate of British butterflies tiled behind a soft, sparkly fanpage layout. Good for fan pages and study logs.",
    category: "anime",
    tags: ["anime", "butterflies", "vintage plate", "sparkle"],
    presetId: "anime-fanpage",
    background: { url: CREDIT.butterflies.url, repeat: "repeat", overlay: 35 },
    decorations: [
      { kind: "emoji", value: "✨", x: 12, y: 24, size: 24, animation: "sparkle" },
      { kind: "emoji", value: "🦋", x: 84, y: 40, size: 26, animation: "float" },
    ],
    credits: [CREDIT.butterflies],
  },
  {
    key: "house-kawaii-blossom",
    name: "Kawaii Cherry Blossom",
    description:
      "Pastel pink boxes over cherry blossom branches, with hearts floating down the page. Nobody is grading your mood emoticon.",
    category: "kawaii",
    tags: ["kawaii", "pastel", "cherry blossom", "hearts"],
    presetId: "kawaii-pastel",
    background: { url: CREDIT.cherryBlossom.url, repeat: "repeat", overlay: 30 },
    decorations: [
      { kind: "emoji", value: "💗", x: 90, y: 22, size: 26, animation: "float" },
      { kind: "emoji", value: "🌸", x: 7, y: 44, size: 24, animation: "sparkle" },
    ],
    credits: [CREDIT.cherryBlossom],
  },
  {
    key: "house-indie-zine",
    name: "Indie Zine & 45s",
    description:
      "1897 printed wallpaper scanned at full detail, a vinyl record in the corner and small caps headings. For people who still buy records.",
    category: "indie",
    tags: ["indie", "zine", "vinyl", "1897", "wallpaper"],
    presetId: "indie-zine",
    background: { url: CREDIT.vintageWallpaper.url, repeat: "repeat", overlay: 40 },
    decorations: [
      { kind: "image", value: CREDIT.vinyl.url, x: 84, y: 70, size: 84, rotate: -15, opacity: 0.9, animation: "spin" },
    ],
    credits: [CREDIT.vintageWallpaper, CREDIT.vinyl],
  },
  {
    key: "house-grunge-scrapbook",
    name: "Grunge Mixtape Scrapbook",
    description:
      "Graffiti wall background, a compact cassette taped to the corner and a scratched, hand-made feel throughout.",
    category: "grunge",
    tags: ["grunge", "mixtape", "cassette", "graffiti"],
    presetId: "grunge-scrapbook",
    background: { url: CREDIT.graffiti.url, repeat: "no-repeat", size: "cover", overlay: 45 },
    decorations: [
      { kind: "image", value: CREDIT.cassette.url, x: 86, y: 8, size: 96, rotate: 8, opacity: 0.92, animation: "none" },
    ],
    credits: [CREDIT.graffiti, CREDIT.cassette],
  },
  {
    key: "house-arcade-storm",
    name: "Arcade Storm",
    description:
      "A lightning strike frozen behind a pixel-green page. All the drama of a 2006 gaming clan page.",
    category: "gaming",
    tags: ["gaming", "storm", "pixel", "arcade"],
    presetId: "retro-gaming",
    background: { url: CREDIT.lightning.url, repeat: "no-repeat", size: "cover", overlay: 55 },
    decorations: [
      { kind: "emoji", value: "🕹️", x: 88, y: 16, size: 30, animation: "float" },
    ],
    credits: [CREDIT.lightning],
  },
  {
    key: "house-starry-romantic",
    name: "Starry Night Romantic",
    description:
      "Van Gogh's sky behind a soft dark red romantic layout. The 1889 painting is public domain, which is why your grandmother's kitchen had a poster of it.",
    category: "romantic",
    tags: ["romantic", "dark", "starry night", "art"],
    presetId: "dark-romantic",
    background: { url: CREDIT.starryNight.url, repeat: "no-repeat", size: "cover", overlay: 45 },
    decorations: [
      { kind: "emoji", value: "✨", x: 10, y: 12, size: 24, animation: "sparkle" },
    ],
    credits: [CREDIT.starryNight],
  },
];

/**
 * The face and soundtrack each official layout brings with it.
 *
 * The picture is one of the layout's own credited artworks (the site logo for
 * the classic layout, which has none), and the song is a short original loop
 * written for that layout's mood. Both travel to the profile that installs the
 * layout, so a theme is a whole page rather than a colour scheme. The loops in
 * `public/themes/` were synthesized for this site, so there is nothing to
 * license and nothing to credit.
 */
const HOUSE_MEDIA: Record<
  string,
  { avatarUrl: string; song: { title: string; artist: string; file: string } }
> = {
  "house-classic-blue": {
    avatarUrl: "/logo.svg",
    song: { title: "Login Screen Serenade", artist: "The Modem Friends", file: "classic-blue.wav" },
  },
  "house-emo-heartbreak": {
    avatarUrl: CREDIT.redRose.url,
    song: { title: "Tears in the Hallway", artist: "Blackout Valentine", file: "emo-heartbreak.wav" },
  },
  "house-pink-glitter": {
    avatarUrl: CREDIT.glitterTexture.url,
    song: { title: "Glitter On Everything", artist: "Sugar Static", file: "pink-glitter.wav" },
  },
  "house-goth-lace": {
    avatarUrl: CREDIT.stainedGlass.url,
    song: { title: "Velvet Requiem", artist: "The Lace Choir", file: "goth-lace.wav" },
  },
  "house-neon-scene": {
    avatarUrl: CREDIT.neonTokyo.url,
    song: { title: "Kabukichō After Midnight", artist: "Neon Sisterhood", file: "neon-scene.wav" },
  },
  "house-y2k-checker": {
    avatarUrl: CREDIT.checkerboard.url,
    song: { title: "Dial-Up Superstar", artist: "Miss 56k", file: "y2k-checker.wav" },
  },
  "house-anime-butterflies": {
    avatarUrl: CREDIT.butterflies.url,
    song: {
      title: "Butterfly Plate (Opening Theme)",
      artist: "Hoshi Club",
      file: "anime-butterflies.wav",
    },
  },
  "house-kawaii-blossom": {
    avatarUrl: CREDIT.cherryBlossom.url,
    song: { title: "Sakura Sprinkle", artist: "Mochi Parade", file: "kawaii-blossom.wav" },
  },
  "house-indie-zine": {
    avatarUrl: CREDIT.vinyl.url,
    song: { title: "Xerox My Heart", artist: "The 45s", file: "indie-zine.wav" },
  },
  "house-grunge-scrapbook": {
    avatarUrl: CREDIT.cassette.url,
    song: { title: "Tape Hiss Lullaby", artist: "Scrapbook Static", file: "grunge-scrapbook.wav" },
  },
  "house-arcade-storm": {
    avatarUrl: CREDIT.lightning.url,
    song: { title: "Storm Level 8", artist: "Power-Up Kids", file: "arcade-storm.wav" },
  },
  "house-starry-romantic": {
    avatarUrl: CREDIT.starryNight.url,
    song: { title: "Slow Dance Under Stars", artist: "The Starry Waltz", file: "starry-romantic.wav" },
  },
};

/** Where a bundled layout song lives; the files ship in `public/themes/`. */
export function houseSongUrl(file: string): string {
  return `/themes/${file}`;
}

/** The profile picture and songs an official layout installs. */
export function houseAssets(theme: HouseTheme) {
  const media = HOUSE_MEDIA[theme.key];
  const avatarUrl = media?.avatarUrl ?? houseImageRefs(theme)[0] ?? "";
  const songs = media
    ? [
        {
          id: `u:${houseSongUrl(media.song.file)}`,
          title: media.song.title,
          artist: media.song.artist,
          url: houseSongUrl(media.song.file),
        },
      ]
    : [];
  const first = songs[0];
  return {
    avatarUrl: avatarUrl || undefined,
    playlist: songs.length ? songs : undefined,
    profileSong: first
      ? {
          trackId: first.id,
          title: first.title,
          artist: first.artist,
          url: first.url,
        }
      : undefined,
  };
}

/** RetroSpace's own collection: every string is part of each theme's identity. */
export function houseImageRefs(theme: HouseTheme): string[] {
  const urls = new Set<string>();
  if (theme.background) urls.add(theme.background.url);
  if (theme.bannerUrl) urls.add(theme.bannerUrl);
  for (const deco of theme.decorations ?? []) {
    if (deco.kind === "image") urls.add(deco.value);
  }
  return [...urls];
}

/** Builds the full, sanitised settings for a house theme. */
export function houseSettings(theme: HouseTheme): ThemeSettings {
  const preset = PRESETS.find((entry) => entry.id === theme.presetId);
  const base = normalizeSettings(
    mergeSettings(defaultSettings(), (preset?.patch ?? {}) as never),
  );
  const patch = {
    background: theme.background
      ? {
          imageUrl: theme.background.url,
          repeat: theme.background.repeat ?? "repeat",
          size: theme.background.size ?? "auto",
          attachment: "fixed",
          overlay: theme.background.overlay ?? 35,
        }
      : undefined,
    banner: theme.bannerUrl
      ? { imageUrl: theme.bannerUrl, height: 150 }
      : undefined,
    decorations: (theme.decorations ?? []).map((deco, index) => ({
      id: `${theme.key}-deco-${index}`,
      kind: deco.kind,
      value: deco.value,
      x: deco.x,
      y: deco.y,
      size: deco.size,
      rotate: deco.rotate ?? 0,
      opacity: deco.opacity ?? 1,
      animation: deco.animation ?? "none",
    })),
  };
  return normalizeSettings(mergeSettings(base, patch as never));
}

export function houseCss(theme: HouseTheme): string {
  const settings = houseSettings(theme);
  return buildThemeCss(settings, settings.advancedCss);
}
