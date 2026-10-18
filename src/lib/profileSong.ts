import type { Track } from "@/components/MusicPlayer";

/** The resolved profile song shape the server hands to the client. */
export type ProfileSongLike =
  | {
      title: string;
      artist: string;
      album?: string;
      year?: number;
      /** empty when the audio file is gone: the player explains that instead of hiding */
      url?: string;
      artworkUrl?: string;
    }
  | null
  | undefined;

/**
 * The selected profile song, as the player needs it.
 *
 * One rule for the editor preview, the theme studio and the published page, so
 * all three show the same track. A song that is selected is always shown, even
 * when its audio cannot be resolved — MusicPlayer then says why, instead of the
 * player silently disappearing.
 */
export function profileTracks(song: ProfileSongLike): Track[] {
  if (!song) return [];
  return [
    {
      title: song.title,
      artist: song.artist,
      album: song.album,
      year: song.year,
      url: song.url ?? "",
      artworkUrl: song.artworkUrl,
    },
  ];
}
