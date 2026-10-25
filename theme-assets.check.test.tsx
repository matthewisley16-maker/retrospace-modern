/**
 * A community layout carries the pictures and music its creator put in it.
 *
 * Publishing snapshots the member's profile picture and music library onto the
 * layout, installing the layout copies them onto the installer's profile, and
 * the gallery/preview show the layout's own face and track instead of a
 * generic sample.
 */
import { expect, test } from "bun:test";
import fs from "node:fs/promises";

const { snapshotThemeAssets, themeAssetPatch, themeAssetsFor, resolveThemeSong } =
  await import("@/convex/lib/themeAssets");
const { buildThemeCss, defaultSettings } = await import("@/convex/lib/themeCore");
const { HOUSE_THEMES, houseAssets } = await import("@/convex/lib/houseThemes");
const { sampleProfileHtml, SAMPLE_DATA } = await import("@/lib/sampleProfile");

const STORAGE = "https://nautical-gnat-920.convex.cloud";
const LINKED = "https://audio.test/helena.mp3";

type PatchRow = Record<string, unknown>;

function profile(overrides: PatchRow = {}) {
  return {
    _id: "profiles:creator",
    avatarUrl: `${STORAGE}/api/storage/storage:face`,
    playlist: [
      { id: `u:${LINKED}`, title: "Helena", artist: "My Chemical Romance", url: LINKED },
      {
        id: "s:storage:two",
        title: "Ohio Is for Lovers",
        artist: "Hawthorne Heights",
        // a stored upload keeps a temporary URL that has since expired
        url: "https://temporary.test/expired",
        storageId: "storage:two",
        album: "The Silence in Black and White",
        year: 2004,
      },
      // a duplicate of the first song, which must not be bundled twice
      { title: "Helena", artist: "My Chemical Romance", url: LINKED },
    ],
    profileSong: {
      trackId: `u:${LINKED}`,
      title: "Helena",
      artist: "My Chemical Romance",
      url: LINKED,
    },
    ...overrides,
  };
}

/* ===================== 1. what gets published ===================== */

test("publishing snapshots the creator's picture and songs", () => {
  const assets = snapshotThemeAssets(profile() as never);

  expect(assets.avatarUrl).toBe(`${STORAGE}/api/storage/storage:face`);
  expect(assets.playlist?.map((track) => track.title)).toEqual([
    "Helena",
    "Ohio Is for Lovers",
  ]);
  // uploaded audio is stored by id, never by the temporary URL
  const uploaded = assets.playlist?.[1];
  expect(uploaded?.storageId).toBe("storage:two");
  expect(uploaded?.url).toBeUndefined();
  // the linked song keeps its playable link
  expect(assets.playlist?.[0].url).toBe(LINKED);

  // the profile song travels with the layout, still pointing at the library id
  expect(assets.profileSong?.trackId).toBe(`u:${LINKED}`);
  expect(assets.profileSong?.title).toBe("Helena");
});

test("a layout publishes no assets when the profile has none", () => {
  const assets = snapshotThemeAssets(
    profile({ avatarUrl: "", playlist: [], profileSong: undefined }) as never,
  );
  expect(assets.avatarUrl).toBeUndefined();
  expect(assets.playlist).toBeUndefined();
  expect(assets.profileSong).toBeUndefined();
});

/* ===================== 2. what installing changes ===================== */

test("installing puts the layout's picture and song on your profile", () => {
  const assets = snapshotThemeAssets(profile() as never);
  const installPatch = themeAssetPatch(
    { playlist: [], avatarUrl: "", profileSong: undefined } as never,
    assets,
  ) as PatchRow & {
    playlist: { title: string }[];
    profileSong: { trackId?: string; title: string };
    songTitle: string;
    songArtist: string;
    profileSongHidden: boolean;
    avatarUrl: string;
  };

  expect(installPatch.playlist.map((track) => track.title)).toEqual([
    "Helena",
    "Ohio Is for Lovers",
  ]);
  expect(installPatch.avatarUrl).toBe(`${STORAGE}/api/storage/storage:face`);
  // the picture is the layout's, so a leftover upload id is cleared
  expect("avatarStorageId" in installPatch).toBe(true);

  // the layout's song becomes the profile song, and the player is shown
  expect(installPatch.profileSong.title).toBe("Helena");
  expect(installPatch.profileSong.trackId).toBe(`u:${LINKED}`);
  expect(installPatch.songTitle).toBe("Helena");
  expect(installPatch.songArtist).toBe("My Chemical Romance");
  expect(installPatch.profileSongHidden).toBe(false);
});

test("installing adds songs without deleting the ones you already had", () => {
  const assets = snapshotThemeAssets(profile() as never);
  const own = {
    playlist: [
      { id: `u:${LINKED}`, title: "Helena", artist: "My Chemical Romance", url: LINKED },
      { title: "my own demo", artist: "me", url: "https://audio.test/mine.mp3" },
    ],
    avatarUrl: "",
    profileSong: undefined,
  };
  const installPatch = themeAssetPatch(own as never, assets) as {
    playlist: { title: string }[];
  };

  // the shared song is not added twice, and the member's own upload survives
  expect(installPatch.playlist.map((track) => track.title)).toEqual([
    "Helena",
    "my own demo",
    "Ohio Is for Lovers",
  ]);
});

test("a full library still gets the layout's song, without overflowing", () => {
  const assets = snapshotThemeAssets(profile() as never);
  const full = {
    playlist: Array.from({ length: 12 }, (_, index) => ({
      title: `my track ${index}`,
      artist: "me",
      url: `https://audio.test/${index}.mp3`,
    })),
    avatarUrl: "",
    profileSong: undefined,
  };
  const installPatch = themeAssetPatch(full as never, assets) as PatchRow & {
    profileSong?: { title: string };
  };

  // the library cannot hold more songs, so it is left alone
  expect("playlist" in installPatch).toBe(false);
  // but the layout's song is still selected for the player
  expect(installPatch.profileSong?.title).toBe("Helena");
});

test("a styling-only layout never wipes your picture or song", () => {
  const installPatch = themeAssetPatch(
    { playlist: [], avatarUrl: `${STORAGE}/api/storage/mine`, profileSong: undefined } as never,
    undefined,
  );
  expect(installPatch).toEqual({});
});

test("an older layout still brings its creator's picture and songs", async () => {
  const ctx = { db: { get: async () => profile() } };

  // nothing stored on the layout: borrow the creator's current profile
  const borrowed = await themeAssetsFor(ctx as never, {
    ownerProfileId: "profiles:creator" as never,
  });
  expect(borrowed?.avatarUrl).toBe(`${STORAGE}/api/storage/storage:face`);
  expect(borrowed?.playlist).toHaveLength(2);

  // a layout that stored its own assets keeps them
  const stored = await themeAssetsFor(ctx as never, {
    assets: { avatarUrl: "https://stored.test/face.png" },
    ownerProfileId: "profiles:creator" as never,
  });
  expect(stored?.avatarUrl).toBe("https://stored.test/face.png");

  // the site's own layouts belong to no member, so there is nothing to borrow
  expect(await themeAssetsFor(ctx as never, {})).toBeUndefined();
});

test("the layout's uploaded song is re-signed for playback", async () => {
  const ctx = {
    storage: {
      getUrl: async (id: string) => `${STORAGE}/api/storage/${id}?fresh=1`,
    },
  };
  const song = await resolveThemeSong(ctx as never, {
    profileSong: {
      trackId: "s:storage:two",
      title: "Ohio Is for Lovers",
      artist: "Hawthorne Heights",
      storageId: "storage:two",
    },
    playlist: [
      {
        id: "s:storage:two",
        title: "Ohio Is for Lovers",
        artist: "Hawthorne Heights",
        storageId: "storage:two",
      },
    ],
  } as never);

  expect(song?.url).toBe(`${STORAGE}/api/storage/storage:two?fresh=1`);
  expect(song?.title).toBe("Ohio Is for Lovers");
});

/* ============ 2b. the site's own layouts bring their own media ============ */

test("every official layout ships a picture and a playing song", async () => {
  expect(HOUSE_THEMES.length).toBeGreaterThan(0);
  for (const theme of HOUSE_THEMES) {
    const assets = houseAssets(theme);
    // the face: one of the layout's own credited pictures (or the site logo)
    expect(assets.avatarUrl).toBeTruthy();
    // the song: a real file in public/themes, with its own title and artist
    expect(assets.playlist).toHaveLength(1);
    const song = assets.playlist![0];
    expect(song.title.length).toBeGreaterThan(2);
    expect(song.artist.length).toBeGreaterThan(1);
    expect(song.url.startsWith("/themes/")).toBe(true);
    expect(assets.profileSong?.url).toBe(song.url);

    // the bundled file is really there, and really six seconds of audio
    const file = await fs.readFile(`public${song.url}`);
    expect(file.subarray(0, 4).toString()).toBe("RIFF");
    expect(file.subarray(8, 12).toString()).toBe("WAVE");
    const sampleRate = file.readUInt32LE(24);
    const dataBytes = file.readUInt32LE(40);
    expect(sampleRate).toBe(16000);
    expect(Math.round(dataBytes / (sampleRate * 2))).toBe(6);
    // and it is not a silent file
    let peak = 0;
    for (let index = 44; index + 1 < file.length; index += 2) {
      peak = Math.max(peak, Math.abs(file.readInt16LE(index)));
    }
    expect(peak).toBeGreaterThan(3000);
  }
});

/**
 * The artwork ships with the site at preview size. Wikimedia's originals are
 * huge (the Starry Night scan is 696 MB) and rate-limited, which left every
 * gallery card with a blank picture frame while it downloaded.
 */
test("every official picture is a small bundled file, not a remote original", async () => {
  const seen = new Set<string>();
  for (const theme of HOUSE_THEMES) {
    for (const credit of theme.credits) {
      if (seen.has(credit.url)) continue;
      seen.add(credit.url);
      expect(credit.url.startsWith("/themes/art/")).toBe(true);
      // the credit still points at the Commons page it came from
      expect(credit.sourceUrl.startsWith("https://commons.wikimedia.org/wiki/File:")).toBe(true);

      const file = await fs.readFile(`public${credit.url}`);
      // a real JPEG with the SOI marker, small enough to paint immediately
      expect(file[0]).toBe(0xff);
      expect(file[1]).toBe(0xd8);
      expect(file.length).toBeLessThan(600 * 1024);
    }
  }
  expect(seen.size).toBeGreaterThan(8);
});

test("an official layout puts its picture and song on your profile", () => {
  const starry = HOUSE_THEMES.find((theme) => theme.key === "house-starry-romantic")!;
  const patch = themeAssetPatch(
    { playlist: [], avatarUrl: "", profileSong: undefined } as never,
    houseAssets(starry) as never,
  ) as PatchRow & {
    playlist: { url?: string; title: string }[];
    songTitle?: string;
    avatarUrl?: string;
  };

  expect(patch.avatarUrl).toBe("/themes/art/starry-night.jpg");
  expect(patch.playlist[0].url).toBe("/themes/starry-romantic.wav");
  expect(patch.songTitle).toBe("Slow Dance Under Stars");
});

/* ===================== 3. what the gallery shows ===================== */

test("the preview shows the layout's own face and plays its own song", () => {
  const settings = defaultSettings();
  const html = sampleProfileHtml(settings, buildThemeCss(settings), {
    ...SAMPLE_DATA,
    avatarUrl: `${STORAGE}/api/storage/storage:face`,
    songTitle: "Ohio Is for Lovers",
    songArtist: "Hawthorne Heights",
    songUrl: `${STORAGE}/api/storage/storage:two`,
  });

  expect(html).toContain(`${STORAGE}/api/storage/storage:face`);
  expect(html).toContain("Ohio Is for Lovers");
  expect(html).toContain(`${STORAGE}/api/storage/storage:two`);
});

/* ===================== 4. the wiring ===================== */

test("publishing and installing are wired to the bundled assets", async () => {
  const themes = await fs.readFile("src/convex/themes.ts", "utf8");
  // publishing (and re-publishing) refreshes the bundled picture and songs
  expect(themes.match(/assets: snapshotThemeAssets\(me\)/g)?.length).toBe(2);
  // installing applies them to the installer, in the same profile write, and
  // older layouts fall back to their creator's profile
  expect(themes).toContain("...themeAssetPatch(me, await themeAssetsFor(ctx, theme))");
  // the gallery reads them through the same fallback
  expect(themes).toContain("await themeAssetsFor(ctx, theme)");
  // a copy of a layout keeps its pictures and music
  expect(themes).toContain("assets: await themeAssetsFor(ctx, theme),");
  // the detail query resolves the layout's own song for the preview
  expect(themes).toContain("song: await resolveThemeSong(ctx, bundled)");

  // the official layouts are seeded with their picture and song, so the
  // gallery has media to show and installing them changes more than colours
  const house = await fs.readFile("src/convex/house.ts", "utf8");
  expect(house).toContain("assets: houseAssets(theme)");
});

test("the home screen preview wears the layout's own face and song", async () => {
  const home = await fs.readFile("src/pages/Home.tsx", "utf8");
  // the same bundled assets the gallery card uses, so the card on the home
  // page no longer paints the anonymous sample picture
  expect(home).toContain('avatarUrl: theme.assets?.avatarUrl || ""');
  expect(home).toContain("songTitle: theme.assets?.song?.title || SAMPLE_DATA.songTitle");
  expect(home).toContain("songArtist: theme.assets?.song?.artist || SAMPLE_DATA.songArtist");
  expect(home).toContain("data={sample}");
});

test("the gallery and detail page show what a layout brings", async () => {
  const detail = await fs.readFile("src/pages/ThemeDetail.tsx", "utf8");
  expect(detail).toContain("Pictures and music included");
  expect(detail).toContain('avatarUrl: assets?.avatarUrl || ""');
  expect(detail).toContain("songUrl: assets?.song?.url || SAMPLE_SONG_URL");
  expect(detail).toContain("data={sample}");
  expect(detail).toContain("Profile song:");

  const gallery = await fs.readFile("src/pages/Themes.tsx", "utf8");
  expect(gallery).toContain("avatarUrl: theme.assets?.avatarUrl || \"\"");
  expect(gallery).toContain("data={sample}");
  expect(gallery).toContain("to your profile");
});
