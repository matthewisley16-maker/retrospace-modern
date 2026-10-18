/**
 * Reads the tags an uploaded audio file already carries: song name, artist,
 * album, year and the embedded cover picture.
 *
 * The parser is imported lazily, so its weight is only paid when someone
 * actually uploads a file — never on a normal page load. Anything unreadable
 * (or a file with no tags at all) comes back as an empty result instead of an
 * error, because a song without tags is perfectly normal.
 */

export type AudioTags = {
  title?: string;
  artist?: string;
  album?: string;
  year?: number;
  /** the embedded cover art, ready to upload */
  cover?: Blob;
};

function text(value: unknown, max = 80): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().replace(/\s+/g, " ");
  return trimmed ? trimmed.slice(0, max) : undefined;
}

function believableYear(value: unknown): number | undefined {
  const year = Math.round(Number(value));
  if (!Number.isFinite(year) || year < 1000 || year > 2100) return undefined;
  return year;
}

export async function readAudioTags(file: File): Promise<AudioTags> {
  try {
    const { parseBlob } = await import("music-metadata");
    const metadata = await parseBlob(file, { duration: false, skipCovers: false });
    const common = metadata.common ?? {};
    const picture = common.picture?.[0];

    let cover: Blob | undefined;
    if (picture?.data) {
      const bytes = Uint8Array.from(picture.data);
      const type = text(picture.format, 60) ?? "image/jpeg";
      // a cover is a picture: the same types the upload flow accepts
      if (/^image\/(png|jpeg|jpg|webp|gif|avif|bmp)$/i.test(type)) {
        cover = new Blob([bytes], { type });
      }
    }

    return {
      title: text(common.title),
      artist: text(common.artist) ?? text(common.artists?.[0]),
      album: text(common.album),
      year: believableYear(common.year),
      cover,
    };
  } catch {
    // not a format we can read, or a corrupt file: the upload still works with
    // whatever the member types
    return {};
  }
}

/** A one-line summary of what was read, for the "here's what we found" note. */
export function describeTags(tags: AudioTags): string {
  const parts: string[] = [];
  if (tags.title) parts.push(`“${tags.title}”`);
  if (tags.artist) parts.push(`by ${tags.artist}`);
  if (tags.album) parts.push(`from ${tags.album}`);
  if (tags.year) parts.push(`(${tags.year})`);
  if (tags.cover) parts.push("with cover art");
  return parts.join(" ");
}
