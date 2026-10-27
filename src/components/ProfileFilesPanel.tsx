import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Btn, Notice } from "@/components/retro";
import {
  buildProjectZip,
  downloadArchive,
  fileKindLabel,
  formatFileSize,
  isCodeFile,
  type ProfileFileRow,
} from "@/lib/profileFiles";
import { buildImportedProject, type ProjectFile } from "@/lib/profileProject";
import { imageFileProblem, fontFileProblem, uploadToStorage } from "@/lib/upload";
import { useMutation } from "convex/react";
import { useMemo, useRef, useState } from "react";

/**
 * The Profile Files panel.
 *
 * One place for everything a profile project brought with it — HTML, CSS,
 * JavaScript, pictures, GIFs and fonts — with the file size, the entry point,
 * replace / rename / remove controls and the warnings for references that no
 * longer resolve.
 */

function measure(file: File): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      resolve({});
      URL.revokeObjectURL(url);
    };
    image.src = url;
  });
}

export function ProfileFilesPanel({
  files,
  onOpenFile,
  onNotice,
  handle,
}: {
  files: ProfileFileRow[] | undefined;
  onOpenFile: (file: ProfileFileRow) => void;
  onNotice: (message: string) => void;
  handle?: string;
}) {
  const removeFile = useMutation(api.profileAssets.remove);
  const replaceFile = useMutation(api.profileAssets.replace);
  const setEntry = useMutation(api.profileAssets.setEntry);
  const generateUploadUrl = useMutation(api.profiles.generateUploadUrl);

  const replaceInput = useRef<HTMLInputElement>(null);
  const [replaceTarget, setReplaceTarget] = useState<ProfileFileRow | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const ordered = useMemo(() => {
    if (!files) return [];
    const rank: Record<string, number> = { html: 0, css: 1, js: 2, image: 3, font: 4 };
    return [...files].sort((a, b) => {
      if (a.entry && !b.entry) return -1;
      if (b.entry && !a.entry) return 1;
      const byKind = (rank[a.kind] ?? 9) - (rank[b.kind] ?? 9);
      return byKind || (a.path ?? a.name).localeCompare(b.path ?? b.name);
    });
  }, [files]);

  // Re-parses the saved project with the permanent picture addresses, so a
  // reference that points at a deleted or renamed file is reported here too.
  const analysis = useMemo(() => {
    if (!ordered.length) return null;
    const urls: Record<string, string> = {};
    const projectFiles: ProjectFile[] = [];
    for (const file of ordered) {
      const path = file.path || file.name;
      if (isCodeFile(file)) {
        projectFiles.push({
          path,
          name: file.name,
          kind: file.kind as "html" | "css" | "js",
          size: file.size ?? (file.content?.length ?? 0),
          text: file.content ?? "",
        });
      } else {
        urls[path] = file.url;
        projectFiles.push({
          path,
          name: file.name,
          kind: file.kind as "image" | "font",
          size: file.size ?? 0,
        });
      }
    }
    const entry = ordered.find((file) => file.entry)?.path;
    return buildImportedProject(projectFiles, urls, entry);
  }, [ordered]);

  function chooseReplace(file: ProfileFileRow) {
    setReplaceTarget(file);
    window.setTimeout(() => replaceInput.current?.click(), 0);
  }

  async function doReplace(file: File) {
    const target = replaceTarget;
    setReplaceTarget(null);
    if (!target) return;
    setError(null);
    setBusy(target._id);
    try {
      if (isCodeFile(target)) {
        const text = await file.text();
        await replaceFile({ assetId: target._id as Id<"profileAssets">, content: text });
        onNotice(`“${target.path ?? target.name}” replaced.`);
        return;
      }
      const problem = target.kind === "font" ? fontFileProblem(file) : imageFileProblem(file);
      if (problem) throw new Error(problem);
      const dimensions = target.kind === "image" ? await measure(file) : {};
      const postUrl = await generateUploadUrl({});
      const storageId = await uploadToStorage(postUrl, file);
      await replaceFile({
        assetId: target._id as Id<"profileAssets">,
        storageId: storageId as Id<"_storage">,
        width: dimensions.width,
        height: dimensions.height,
      });
      onNotice(`“${target.name}” replaced.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That file could not be replaced.");
    } finally {
      setBusy(null);
    }
  }

  function rename(file: ProfileFileRow) {
    const next = window.prompt(
      "What should this file be called? The path used by your code stays the same, so references keep working.",
      file.name,
    );
    if (next === null) return;
    void replaceFile({ assetId: file._id as Id<"profileAssets">, name: next })
      .then(() => onNotice("File renamed."))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "That file could not be renamed."),
      );
  }

  function remove(file: ProfileFileRow) {
    if (
      !window.confirm(
        `Remove “${file.path ?? file.name}” from your profile files? Code that still points at it will stop working.`,
      )
    ) {
      return;
    }
    void removeFile({ assetId: file._id as Id<"profileAssets"> })
      .then(() => onNotice(`“${file.name}” removed.`))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "That file could not be removed."),
      );
  }

  function markEntry(file: ProfileFileRow) {
    void setEntry({ assetId: file._id as Id<"profileAssets"> })
      .then(() => onNotice(`“${file.path ?? file.name}” is now the project's entry page.`))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "The entry point could not be changed."),
      );
  }

  async function exportProject() {
    setExporting(true);
    setError(null);
    try {
      const archive = [];
      for (const file of ordered) {
        const path = file.path || file.name;
        if (isCodeFile(file)) {
          archive.push({ path, text: file.content ?? "" });
          continue;
        }
        let bytes: Uint8Array | undefined;
        if (file.url) {
          try {
            const response = await fetch(file.url);
            if (response.ok) bytes = new Uint8Array(await response.arrayBuffer());
          } catch {
            // a blocked fetch still exports the file's address below
          }
        }
        archive.push({ path, bytes, url: file.url });
      }
      const bytes = buildProjectZip(archive, {
        handle,
        entry: ordered.find((file) => file.entry)?.path ?? "",
      });
      downloadArchive(bytes, `${handle || "myspace"}-profile.zip`);
      onNotice("Project exported as a ZIP.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The export did not finish.");
    } finally {
      setExporting(false);
    }
  }

  const accept =
    replaceTarget && isCodeFile(replaceTarget)
      ? replaceTarget.kind === "html"
        ? ".html,.htm,text/html"
        : replaceTarget.kind === "css"
          ? ".css,text/css"
          : ".js,.mjs,text/javascript"
      : replaceTarget?.kind === "font"
        ? ".woff2,.woff,.ttf,.otf"
        : "image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp,image/svg+xml";

  return (
    <div className="profile-files">
      <div className="profile-files-head">
        <div>
          <b>Profile Files</b>
          <p className="retro-meta" style={{ margin: 0 }}>
            {ordered.length
              ? `${ordered.length} file${ordered.length === 1 ? "" : "s"} saved to your profile.`
              : "Nothing saved yet — import a project to fill this shelf."}
          </p>
        </div>
        <Btn small disabled={!ordered.length || exporting} onClick={() => void exportProject()}>
          {exporting ? "packing…" : "Export project (.zip)"}
        </Btn>
      </div>

      <input
        ref={replaceInput}
        type="file"
        accept={accept}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void doReplace(file);
          event.target.value = "";
        }}
      />

      {error ? <Notice>{error}</Notice> : null}

      {!files ? (
        <p className="retro-meta">Loading your files…</p>
      ) : ordered.length === 0 ? (
        <p className="retro-meta">
          Upload an HTML file, a stylesheet, a script, or a ZIP of a whole
          profile — they will be listed here with their sizes and status.
        </p>
      ) : (
        <div className="profile-file-list">
          {ordered.map((file) => (
            <div key={file._id} className={`profile-file${file.entry ? " is-entry" : ""}`}>
              <span className={`profile-file-kind kind-${file.kind}`}>
                {fileKindLabel(file.kind)}
              </span>
              <div className="profile-file-main">
                <b title={file.path ?? file.name}>{file.path ?? file.name}</b>
                <span className="retro-meta">
                  {formatFileSize(file.size)}
                  {file.entry ? " · entry point" : ""}
                  {file.width && file.height ? ` · ${file.width}×${file.height}` : ""}
                  {file.kind === "image" && /\.gif$/i.test(file.path ?? file.name)
                    ? " · animated"
                    : ""}
                </span>
              </div>
              <div className="profile-file-actions">
                {isCodeFile(file) || file.kind === "image" ? (
                  <button
                    type="button"
                    className="code-tool"
                    onClick={() => onOpenFile(file)}
                    title={
                      isCodeFile(file)
                        ? "Open this file in the code editor"
                        : "Open the picture in a new tab"
                    }
                  >
                    open
                  </button>
                ) : null}
                {file.kind === "html" && !file.entry ? (
                  <button
                    type="button"
                    className="code-tool"
                    onClick={() => markEntry(file)}
                    title="Use this HTML file as the profile's entry page"
                  >
                    make entry
                  </button>
                ) : null}
                <button
                  type="button"
                  className="code-tool"
                  disabled={busy === file._id}
                  onClick={() => chooseReplace(file)}
                >
                  {busy === file._id ? "saving…" : "replace"}
                </button>
                <button type="button" className="code-tool" onClick={() => rename(file)}>
                  rename
                </button>
                <button
                  type="button"
                  className="code-tool code-tool-danger"
                  onClick={() => remove(file)}
                >
                  delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {analysis && (analysis.missing.length > 0 || analysis.warnings.length > 0) ? (
        <div className="profile-file-warnings">
          <b>Reference checks</b>
          {analysis.missing.length ? (
            <p className="retro-meta">
              Missing from the project:{" "}
              <code>{analysis.missing.slice(0, 8).join(", ")}</code>
              {analysis.missing.length > 8 ? ` and ${analysis.missing.length - 8} more` : ""}.
            </p>
          ) : null}
          <ul>
            {analysis.warnings.slice(0, 8).map((warning, index) => (
              <li key={`${warning.path}-${index}`}>
                {warning.path ? <code>{warning.path}</code> : null} {warning.message}
              </li>
            ))}
          </ul>
          {analysis.warnings.length > 8 ? (
            <p className="retro-meta">
              {analysis.warnings.length - 8} more note
              {analysis.warnings.length - 8 === 1 ? "" : "s"} — they appear when you
              import the project again.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
