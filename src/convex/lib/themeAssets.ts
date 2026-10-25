import type { Doc, Id } from "../_generated/dataModel";
import {
  cleanArtworkUrl,
  cleanHttpsUrl,
  cleanYear,
  resolveProfileSong,
  trackKey,
} from "./music";
import { cleanLine } from "./util";

/**
 * The pictures and music a layout carries.
 *
 * A layout used to be colours and furniture only: the creator's profile
 * picture and their songs stayed behind on their own profile, so installing a
 * community layout from the gallery gave you the frame but not the face or the
 * soundtrack. These helpers take a snapshot of those assets when a member
 * publishes, and copy them onto whoever installs the layout.
 */

export type ThemeAssets = NonNullable<Doc<"themes">["assets"]>;
export type ThemeTrack = NonNullable<ThemeAssets["playlist"]>[number];

/** The library limit (profiles.playlist); a layout cannot import past it. */
export const MAX_THEME_TRACKS = 12;

type TrackLike = {
  id?: string;
  trackId?: string;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  url?: string;
  storageId?: Id<"_storage">;
  artworkUrl?: string;
};

function cleanTrack(track: TrackLike): ThemeTrack | null {
  const title = cleanLine(track.title, 80);
  if (!title) return null;
  return {
    id: track.id ?? track.trackId ?? trackKey(track),
    title,
    artist: cleanLine(track.artist, 80) || "unknown artist",
    album: cleanLine(track.album ?? "", 80) || undefined,
    year: cleanYear(track.year),
    // an uploaded file is re-signed on every read, so its temporary URL is
    // never worth keeping
    url: track.storageId ? undefined : cleanHttpsUrl(track.url) || undefined,
    storageId: track.storageId,
    artworkUrl: cleanArtworkUrl(track.artworkUrl),
  };
}

/** What the member's profile picture and music library look like right now. */
export function snapshotThemeAssets(me: Doc<"profiles">): ThemeAssets {
  const playlist: ThemeTrack[] = [];
  const seen = new Set<string>();
  for (const track of me.playlist ?? []) {
    if (playlist.length >= MAX_THEME_TRACKS) break;
    const cleaned = cleanTrack(track);
    if (!cleaned) continue;
    const key = trackKey(cleaned);
    if (seen.has(key)) continue;
    seen.add(key);
    playlist.push(cleaned);
  }

  // a selection points at its library track by `trackId`; the bundled song
  // keeps that shape so it can be stored on a profile unchanged
  const song = me.profileSong ? cleanTrack(me.profileSong) : null;
  return {
    avatarUrl: cleanHttpsUrl(me.avatarUrl, 500) || undefined,
    profileSong: song
      ? {
          trackId: song.id,
          title: song.title,
          artist: song.artist,
          album: song.album,
          year: song.year,
          url: song.url,
          storageId: song.storageId,
          artworkUrl: song.artworkUrl,
        }
      : undefined,
    playlist: playlist.length ? playlist : undefined,
  };
}

/**
 * The profile fields that put a layout's picture and songs on the installer.
 *
 * The installer's own library is kept: the layout's songs are added to it, not
 * swapped in, so installing a layout never deletes music someone uploaded
 * themselves. The layout's own song does become the profile song — that is the
 * point of installing it — and its profile picture replaces the current one.
 */
export function themeAssetPatch(
  me: Pick<Doc<"profiles">, "playlist" | "avatarUrl" | "profileSong">,
  assets: ThemeAssets | undefined,
): Partial<Doc<"profiles">> {
  const patch: Partial<Doc<"profiles">> = {};
  if (!assets) return patch;

  const own = me.playlist ?? [];
  const playlist = [...own];
  const seen = new Set(own.map((track) => trackKey(track)));
  for (const track of assets.playlist ?? []) {
    if (playlist.length >= MAX_THEME_TRACKS) break;
    const key = trackKey(track);
    if (seen.has(key)) continue;
    seen.add(key);
    playlist.push(track);
  }
  if (playlist.length !== own.length) patch.playlist = playlist;

  const song = assets.profileSong;
  if (song) {
    const key = trackKey(song);
    // prefer the library copy (its URL is re-signed on read); fall back to the
    // snapshot so a full library still gets the layout's song
    const chosen: TrackLike =
      playlist.find((track) => trackKey(track) === key) ?? song;
    patch.profileSong = {
      trackId: key,
      title: chosen.title,
      artist: chosen.artist,
      album: chosen.album,
      year: chosen.year,
      url: chosen.storageId ? undefined : chosen.url,
      storageId: chosen.storageId,
      artworkUrl: chosen.artworkUrl,
    };
    // choosing a song is a request to show it
    patch.profileSongHidden = false;
    patch.songTitle = chosen.title;
    patch.songArtist = chosen.artist;
  }

  if (assets.avatarUrl) {
    patch.avatarUrl = assets.avatarUrl;
    // the picture is the layout's, not a leftover upload of the installer's
    patch.avatarStorageId = undefined;
  }

  return patch;
}

/**
 * The pictures and music a layout brings.
 *
 * Layouts published before layouts carried them have nothing stored, so they
 * fall back to their creator's current profile: an old community layout still
 * hands you the creator's picture and songs instead of arriving empty.
 */
export async function themeAssetsFor(
  ctx: { db: { get: (id: Id<"profiles">) => Promise<Doc<"profiles"> | null> } },
  theme: {
    assets?: ThemeAssets;
    ownerProfileId?: Id<"profiles">;
  },
) {
  if (theme.assets) return theme.assets;
  if (!theme.ownerProfileId) return undefined;
  const owner = await ctx.db.get(theme.ownerProfileId);
  return owner ? snapshotThemeAssets(owner) : undefined;
}

/** The layout's own song with a playable URL, for the gallery and previews. */
export async function resolveThemeSong(
  ctx: { storage: { getUrl: (id: Id<"_storage">) => Promise<string | null> } },
  assets: ThemeAssets | undefined,
) {
  if (!assets?.profileSong) return null;
  return await resolveProfileSong(ctx, {
    profileSong: assets.profileSong,
    playlist: assets.playlist ?? [],
  });
}
