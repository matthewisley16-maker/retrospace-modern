/**
 * Shared helpers for the existing Convex storage upload flow: the same
 * `generateUploadUrl` → POST file → storageId path used by avatars, banners,
 * pictures and songs.
 */

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 12 * 1024 * 1024;

const IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/bmp",
];

const AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/aac",
  "audio/webm",
  "audio/flac",
];

function megabytes(bytes: number) {
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}

/** null when the file is fine, otherwise the sentence to show the member. */
export function imageFileProblem(file: File): string | null {
  if (file.size === 0) return "That file is empty. Pick another picture.";
  if (!IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return `${file.type || "That file type"} is not a picture we can show. Use PNG, JPG, WebP, GIF or AVIF.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `That picture is ${megabytes(file.size)} — the limit is ${megabytes(MAX_IMAGE_BYTES)}.`;
  }
  return null;
}

export function audioFileProblem(file: File): string | null {
  if (file.size === 0) return "That file is empty. Pick another song.";
  const type = file.type.toLowerCase();
  // some browsers report an empty type for .mp3/.m4a; allow those by extension
  const looksAudio = AUDIO_TYPES.includes(type) || /\.(mp3|ogg|wav|m4a|aac|flac|webm)$/i.test(file.name);
  if (!looksAudio) {
    return `${file.type || "That file type"} is not audio we can play. Use MP3, OGG, WAV, M4A or FLAC.`;
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return `That song is ${megabytes(file.size)} — keep it under ${megabytes(MAX_AUDIO_BYTES)}.`;
  }
  return null;
}

/**
 * Uploads a file to a Convex upload URL, reporting real progress. Rejects with
 * a readable sentence so callers can show the failure instead of pretending.
 */
export function uploadToStorage(
  uploadUrl: string,
  file: Blob,
  onProgress?: (percent: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", uploadUrl, true);
    request.setRequestHeader("Content-Type", file.type || "application/octet-stream");

    request.upload.onprogress = (event) => {
      if (onProgress && event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onerror = () =>
      reject(new Error("The upload failed — check your connection and try again."));
    request.onabort = () => reject(new Error("The upload was cancelled."));
    request.onload = () => {
      if (request.status < 200 || request.status >= 300) {
        reject(new Error(`The upload failed (HTTP ${request.status}). Try a smaller file.`));
        return;
      }
      try {
        const payload = JSON.parse(request.responseText) as { storageId?: string };
        if (!payload.storageId) {
          reject(new Error("The upload did not return a file id, so nothing was saved."));
          return;
        }
        resolve(payload.storageId);
      } catch {
        reject(new Error("The upload response could not be read, so nothing was saved."));
      }
    };

    onProgress?.(0);
    request.send(file);
  });
}
