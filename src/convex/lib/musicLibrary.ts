import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { cleanLine } from "./util";
import {
  cleanArtworkUrl,
  cleanHttpsUrl,
  cleanYear,
  findTrack,
  resolveTrack,
  selectionReferences,
  trackKey,
} from "./music";

/**
 * The write side of the existing music library (`profiles.playlist`). The
 * public mutations and the test harness both call these, so the storage rules,
 * track ids and profile-music rules live in exactly one place.
 */

export const MAX_LIBRARY_TRACKS = 12;

export async function addLibraryTrack(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  args: {
    title: string;
    artist: string;
    album?: string;
    year?: number;
    url?: string;
    storageId?: Id<"_storage">;
    artworkUrl?: string;
  },
) {
  const playlist = [...(me.playlist ?? [])];
  if (playlist.length >= MAX_LIBRARY_TRACKS) {
    throw new Error("A profile playlist holds 12 tracks. Remove one first.");
  }

  let url = cleanHttpsUrl(args.url);
  if (args.storageId) {
    url = (await ctx.storage.getUrl(args.storageId)) ?? "";
  }
  if (!url) throw new Error("Attach an audio file or paste an https link.");
  if (!cleanHttpsUrl(url)) throw new Error("Audio links must start with https://");

  const title = cleanLine(args.title, 80);
  const artist = cleanLine(args.artist, 80);
  if (!title) throw new Error("Give the track a title.");

  // stable library id, the same value trackKey() derives for older tracks
  const id = args.storageId ? `s:${args.storageId}` : `u:${url}`;
  if (playlist.some((track) => trackKey(track) === id)) {
    throw new Error("That song is already in your library.");
  }

  const album = cleanLine(args.album, 80);
  playlist.push({
    id,
    title,
    artist: artist || "unknown artist",
    album: album || undefined,
    year: cleanYear(args.year),
    // uploaded files are re-signed on read; keep the id, not a temp URL
    url: args.storageId ? undefined : url,
    storageId: args.storageId,
    artworkUrl: cleanArtworkUrl(args.artworkUrl),
  });
  await ctx.db.patch(me._id, { playlist, lastActiveAt: Date.now() });
  return { length: playlist.length, id };
}

export async function removeLibraryTrack(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  args: { index?: number; trackId?: string },
) {
  const playlist = [...(me.playlist ?? [])];
  const position = args.trackId
    ? playlist.findIndex((track) => trackKey(track) === args.trackId!.trim())
    : typeof args.index === "number" && Number.isInteger(args.index)
      ? args.index
      : -1;
  if (position < 0 || position >= playlist.length) {
    throw new Error("That track is already gone.");
  }
  const [removed] = playlist.splice(position, 1);
  const patch: Record<string, unknown> = { playlist, lastActiveAt: Date.now() };
  // deleting a library song clears any profile selection pointing at it
  const clearedSelection = Boolean(
    removed && selectionReferences(me.profileSong, removed),
  );
  if (clearedSelection) patch.profileSong = undefined;
  await ctx.db.patch(me._id, patch as never);
  return { length: playlist.length, clearedSelection };
}

export async function selectProfileSong(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  args: { trackId?: string; index?: number },
) {
  const playlist = me.playlist ?? [];
  const track = args.trackId
    ? findTrack(playlist, args.trackId.trim())
    : typeof args.index === "number" && Number.isInteger(args.index)
      ? playlist[args.index] ?? null
      : null;
  if (!track) {
    throw new Error("That song is not in your music library. Pick another one.");
  }
  const resolved = await resolveTrack(ctx, track);
  if (!resolved.url) {
    throw new Error(
      "That song has no audio file attached yet — add a link or upload it first.",
    );
  }
  await ctx.db.patch(me._id, {
    profileSong: {
      trackId: resolved.id,
      title: resolved.title,
      artist: resolved.artist,
      album: resolved.album,
      year: resolved.year,
      // never persist a temporary storage URL; reads re-sign it
      url: resolved.storageId ? undefined : resolved.url,
      storageId: resolved.storageId,
      artworkUrl: resolved.artworkUrl,
    },
    // picking a song is a request to show it
    profileSongHidden: false,
    songTitle: resolved.title,
    songArtist: resolved.artist,
    lastActiveAt: Date.now(),
  });
  return {
    trackId: resolved.id,
    title: resolved.title,
    artist: resolved.artist,
  };
}

export async function clearProfileSongFor(
  ctx: MutationCtx,
  me: Doc<"profiles">,
) {
  if (!me.profileSong) return { cleared: false };
  await ctx.db.patch(me._id, {
    profileSong: undefined,
    profileSongHidden: false,
    lastActiveAt: Date.now(),
  });
  return { cleared: true };
}

export async function setProfileSongVisibility(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  hidden: boolean,
) {
  if (!me.profileSong) {
    throw new Error("Pick a profile song first, then you can hide the player.");
  }
  await ctx.db.patch(me._id, {
    profileSongHidden: hidden,
    lastActiveAt: Date.now(),
  });
  return { hidden };
}
