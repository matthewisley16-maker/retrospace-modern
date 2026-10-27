import { zipSync } from "fflate";

/**
 * Book-keeping for the member's profile files.
 *
 * Kept out of the components so the same list, sizes and export archive are
 * used by the import dialog, the files panel and the checks.
 */

export type ProfileFileKind = "image" | "font" | "html" | "css" | "js";

export type ProfileFileRow = {
  _id: string;
  kind: ProfileFileKind;
  url: string;
  name: string;
  /** path inside the member's project, when the file was imported */
  path?: string;
  /** text of an html/css/js file */
  content?: string;
  size?: number;
  /** the imported HTML document a project starts from */
  entry?: boolean;
  width?: number;
  height?: number;
  createdAt: number;
  updatedAt?: number;
};

export const CODE_FILE_KINDS: ProfileFileKind[] = ["html", "css", "js"];

export function isCodeFile(file: { kind: string }): boolean {
  return (CODE_FILE_KINDS as string[]).includes(file.kind);
}

export function fileKindLabel(kind: ProfileFileKind): string {
  if (kind === "html") return "HTML";
  if (kind === "css") return "CSS";
  if (kind === "js") return "JS";
  if (kind === "font") return "Font";
  return "Picture";
}

export function formatFileSize(bytes: number | undefined): string {
  if (!bytes || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round((bytes / 1024) * 10) / 10} kB`;
  return `${Math.round((bytes / 1024 / 1024) * 10) / 10} MB`;
}

export type ArchiveFile = {
  path: string;
  /** text content for code files */
  text?: string;
  /** raw content for pictures and fonts */
  bytes?: Uint8Array;
  /** where a picture can be fetched from when it was not uploaded in this tab */
  url?: string;
};

/**
 * Builds the downloadable ZIP for a member's project.
 *
 * Code is written straight into the archive. Pictures and fonts are included
 * when their bytes are on hand (an import in this session); otherwise a small
 * `.url.txt` beside them records the permanent address, so an export is never
 * silently incomplete.
 */
export function buildProjectZip(
  files: ArchiveFile[],
  meta: { handle?: string; entry?: string } = {},
): Uint8Array {
  const encoder = new TextEncoder();
  const archive: Record<string, Uint8Array> = {};
  for (const file of files) {
    const path = file.path.replace(/^\/+/, "") || "file";
    if (file.text !== undefined) {
      archive[path] = encoder.encode(file.text);
      continue;
    }
    if (file.bytes && file.bytes.byteLength) {
      archive[path] = file.bytes;
      continue;
    }
    if (file.url) {
      archive[`${path}.url.txt`] = encoder.encode(
        `This picture lives at:\n${file.url}\n\nDownload it and add it to the project to include the file itself.\n`,
      );
    }
  }
  archive["profile.json"] = encoder.encode(
    JSON.stringify(
      {
        format: "freeretrospace-profile",
        version: 1,
        exportedAt: new Date().toISOString(),
        handle: meta.handle ?? "",
        entry: meta.entry ?? "",
        files: files.map((file) => file.path),
      },
      null,
      2,
    ),
  );
  return zipSync(archive, { level: 6 });
}

/** Saves a generated archive through the browser's download flow. */
export function downloadArchive(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
