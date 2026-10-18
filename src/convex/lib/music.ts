import type { Doc, Id } from "../_generated/dataModel";

/**
 * Profile music helpers. The music library is the existing `profiles.playlist`
 * array — nothing here adds a table or a second library. A selection is stored
 * as a *reference* (`profileSong.trackId`) plus a small snapshot for rendering.
 */

export type PlaylistTrack = NonNullable<Doc<"profiles">["playlist"]>[number];
export type ProfileSong = NonNullable<Doc<"profiles">["profileSong"]>;

/** Only https links are accepted, same rule the library already enforced. */
const HTTPS_URL = /^https:\/\/[^\s"'<>]+$/i;

export function cleanHttpsUrl(value: unknown, max = 500): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, max);
  return HTTPS_URL.test(trimmed) ? trimmed : "";
}

/** A release year, kept only when it is a believable four-digit year. */
export function cleanYear(value: unknown): number | undefined {
  const year = Math.round(Number(value));
  if (!Number.isFinite(year) || year < 1000 || year > 2100) return undefined;
  return year;
}

/** A cover picture: https, and not a vector/icon a browser cannot show inline. */
export function cleanArtworkUrl(value: unknown): string | undefined {
  const url = cleanHttpsUrl(value, 500);
  if (!url) return undefined;
  if (/\.(svg|ico)(?:[?#]|$)/i.test(url)) return undefined;
  return url;
}

/**
 * Stable identity for a library track: the upload id for files, the link for
 * linked audio. Older tracks have no stored id, so it is derived — which gives
 * exactly the same key the add mutation writes for new tracks.
 */
export function trackKey(track: {
  id?: string;
  storageId?: Id<"_storage">;
  url?: string;
}): string {
  if (track.id) return track.id;
  if (track.storageId) return `s:${track.storageId}`;
  return `u:${(track.url ?? "").trim()}`;
}

export function findTrack(
  playlist: PlaylistTrack[],
  trackId: string,
): PlaylistTrack | null {
  return playlist.find((track) => trackKey(track) === trackId) ?? null;
}

/** Whether a saved selection points at this library track. */
export function selectionReferences(
  song: ProfileSong | undefined,
  track: PlaylistTrack,
): boolean {
  if (!song) return false;
  if (song.trackId) return song.trackId === trackKey(track);
  if (song.storageId && track.storageId) return song.storageId === track.storageId;
  return Boolean(song.url) && song.url === track.url;
}

type StorageCtx = {
  storage: { getUrl: (id: Id<"_storage">) => Promise<string | null> };
};

/**
 * A track as the player needs it. Uploaded audio is re-signed on every read:
 * the URL stored when the track was added is a temporary link, so keeping it
 * would leave the song silently unplayable later.
 */
export async function resolveTrack(ctx: StorageCtx, track: PlaylistTrack) {
  const fresh = track.storageId
    ? (await ctx.storage.getUrl(track.storageId)) ?? ""
    : "";
  return {
    id: trackKey(track),
    title: track.title,
    artist: track.artist,
    album: track.album,
    year: track.year,
    url: fresh || track.url || "",
    storageId: track.storageId,
    artworkUrl: cleanArtworkUrl(track.artworkUrl),
  };
}

export async function resolvePlaylist(
  ctx: StorageCtx,
  playlist: PlaylistTrack[],
) {
  return await Promise.all(playlist.map((track) => resolveTrack(ctx, track)));
}

/**
 * The selected song, resolved against the current library. When the referenced
 * track is gone the selection is treated as cleared, so a deleted song can
 * never leave a dead player on the profile.
 */
export async function resolveProfileSong(
  ctx: StorageCtx,
  profile: Pick<Doc<"profiles">, "profileSong" | "playlist">,
) {
  const song = profile.profileSong;
  if (!song) return null;

  if (song.trackId) {
    const track = findTrack(profile.playlist ?? [], song.trackId);
    if (track) {
      const resolved = await resolveTrack(ctx, track);
      return { ...resolved, trackId: resolved.id };
    }
    // the library track was removed after the selection was saved. The member
    // still chose this song, so the snapshot is kept: the player shows it, and
    // says the audio is missing instead of quietly disappearing.
  }

  // the legacy/reference-less shape: whatever was saved with the selection
  const fresh = song.storageId
    ? (await ctx.storage.getUrl(song.storageId)) ?? ""
    : "";
  return {
    trackId: undefined,
    title: song.title,
    artist: song.artist,
    album: song.album,
    year: song.year,
    url: fresh || song.url || "",
    storageId: song.storageId,
    artworkUrl: cleanArtworkUrl(song.artworkUrl),
  };
}
