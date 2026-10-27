import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Btn, Notice } from "@/components/retro";
import { ProfileFilesPanel } from "@/components/ProfileFilesPanel";
import { ProfileSandbox } from "@/components/ProfileSandbox";
import {
  inspectProfileCss,
  inspectProfileHtml,
  sanitizeProfileCss,
  sanitizeProfileHtml,
  sanitizeProfileJs,
} from "@/convex/lib/profileCode";
import {
  formatFileSize,
  isCodeFile,
  type ProfileFileRow,
} from "@/lib/profileFiles";
import {
  buildImportedProject,
  filesFromZip,
  kindForFile,
  projectFileName,
  readProjectFile,
  stripSharedRoot,
  type ImportedProject,
  type ProjectFile,
} from "@/lib/profileProject";
import { fontFileProblem, imageFileProblem, uploadToStorage } from "@/lib/upload";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useRef, useState } from "react";

export type AppliedCode = { html: string; css: string; js: string; entry: string };

type FileStatus = {
  path: string;
  name: string;
  kind: string;
  size: number;
  status: "reading" | "saved" | "uploaded" | "error" | "ignored";
  message?: string;
};

const MAX_FILES = 60;

const MIME_BY_EXTENSION: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  bmp: "image/bmp",
  svg: "image/svg+xml",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  otf: "font/otf",
};

function blobFor(file: ProjectFile): File {
  const extension = /\.([a-z0-9]+)$/i.exec(file.path)?.[1]?.toLowerCase() ?? "";
  return new File([file.bytes as unknown as BlobPart], file.name, {
    type: MIME_BY_EXTENSION[extension] ?? "application/octet-stream",
  });
}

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

/**
 * Import code files into a profile.
 *
 * Accepts `.html`, `.htm`, `.css`, `.js`, pictures, GIFs, fonts and a ZIP of a
 * whole project, by picker or drag-and-drop. The files are unpacked in the
 * browser, their local references are resolved against each other, pictures
 * and fonts are uploaded to permanent storage and the code is saved to the
 * member's profile files. Only after that does the member choose what to do
 * with the design — importing never silently replaces a published profile.
 */
export function ProfileImporter({
  open,
  onClose,
  onApply,
  onOpenInEditor,
  onOpenFile,
  onPreview,
  onSaveTheme,
  onPublishTheme,
  onRestore,
  hasBackup,
  handle,
  onNotice,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (code: AppliedCode) => void;
  onOpenInEditor: (code: AppliedCode) => void;
  /** opens one saved file in its tab without touching the others */
  onOpenFile: (file: ProfileFileRow) => void;
  onPreview: (code: AppliedCode) => void;
  onSaveTheme: (code: AppliedCode) => void;
  onPublishTheme: (code: AppliedCode) => void;
  onRestore: () => void;
  hasBackup: boolean;
  handle?: string;
  onNotice: (message: string) => void;
}) {
  const files = useQuery(api.profileAssets.list) as ProfileFileRow[] | undefined;
  const saveCode = useMutation(api.profileAssets.saveCode);
  const setEntryRow = useMutation(api.profileAssets.setEntry);
  const registerAsset = useMutation(api.profileAssets.register);
  const generateUploadUrl = useMutation(api.profiles.generateUploadUrl);

  const [tab, setTab] = useState<"import" | "files">("import");
  const [dragging, setDragging] = useState(false);
  const [reading, setReading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<FileStatus[]>([]);
  const [pending, setPending] = useState<ProjectFile[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [entry, setEntry] = useState("");
  const [project, setProject] = useState<ImportedProject | null>(null);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const sanitized = useMemo(() => {
    if (!project) return null;
    return {
      html: sanitizeProfileHtml(project.html),
      css: sanitizeProfileCss(project.css),
      js: sanitizeProfileJs(project.js),
    };
  }, [project]);

  const code: AppliedCode | null = project
    ? {
        html: sanitized?.html ?? project.html,
        css: sanitized?.css ?? project.css,
        js: sanitized?.js ?? project.js,
        entry: project.entry,
      }
    : null;

  // What the profile compiler will drop or repair, shown next to the import
  // summary instead of only appearing after the design is applied.
  const codeNotes = useMemo(() => {
    if (!project) return [];
    return [...inspectProfileHtml(project.html), ...inspectProfileCss(project.css)]
      .slice(0, 10)
      .map((issue) => ({ line: issue.line, message: issue.message }));
  }, [project]);

  function setStatus(path: string, patch: Partial<FileStatus>) {
    setStatuses((current) =>
      current.map((row) => (row.path === path ? { ...row, ...patch } : row)),
    );
  }

  async function addFiles(list: File[]) {
    if (!open || list.length === 0) return;
    setError(null);
    setReading(true);
    try {
      const collected: ProjectFile[] = [];
      const fresh: FileStatus[] = [];
      if (list.length > MAX_FILES) {
        throw new Error(`Choose at most ${MAX_FILES} files at a time. A ZIP counts as one.`);
      }
      for (const file of list) {
        const lower = file.name.toLowerCase();
        // Reject what we cannot use before reading a huge file into memory,
        // so an oversized upload reports itself instead of stalling the tab.
        const guessed = kindForFile(file.name, file.type);
        const isZip = lower.endsWith(".zip") || file.type === "application/zip";
        if (guessed === "other" && !isZip) {
          fresh.push({
            path: file.name,
            name: file.name,
            kind: "other",
            size: file.size,
            status: "ignored",
            message:
              "Only HTML, CSS, JavaScript, pictures, GIFs and fonts can be imported.",
          });
          continue;
        }
        if (guessed === "image" || guessed === "font") {
          const problem =
            guessed === "image" ? imageFileProblem(file) : fontFileProblem(file);
          if (problem) {
            fresh.push({
              path: file.name,
              name: file.name,
              kind: guessed,
              size: file.size,
              status: "error",
              message: problem,
            });
            continue;
          }
        }
        if (isZip) {
          fresh.push({
            path: file.name,
            name: file.name,
            kind: "zip",
            size: file.size,
            status: "reading",
          });
          // strip the wrapper folder the archive usually adds, so its paths
          // line up with the references inside the project
          const entries = stripSharedRoot(
            filesFromZip(new Uint8Array(await file.arrayBuffer())),
          );
          if (!entries.length) throw new Error(`${file.name} has no HTML, CSS, JS or image files.`);
          for (const entryFile of entries) {
            const unsupported = entryFile.kind === "other";
            if (!unsupported) collected.push(entryFile);
            fresh.push({
              path: entryFile.path,
              name: projectFileName(entryFile.path),
              kind: entryFile.kind,
              size: entryFile.size,
              status: unsupported ? "ignored" : "reading",
              message: unsupported
                ? "Not a profile file: only HTML, CSS, JavaScript, pictures, GIFs and fonts are imported."
                : undefined,
            });
          }
          continue;
        }
        const read = await readProjectFile(file);
        const kind = read.kind === "other" ? kindForFile(read.path, file.type) : read.kind;
        if (kind === "other") {
          fresh.push({
            path: read.path,
            name: read.name,
            kind: "other",
            size: read.size,
            status: "ignored",
            message: "Only HTML, CSS, JavaScript, pictures, GIFs and fonts can be imported.",
          });
          continue;
        }
        collected.push({ ...read, kind });
        fresh.push({
          path: read.path,
          name: read.name,
          kind,
          size: read.size,
          status: "reading",
        });
      }

      if (!collected.length) {
        setStatuses(fresh);
        throw new Error(
          "None of those files could be imported. Use .html, .css, .js, images, GIFs, fonts or a .zip project.",
        );
      }

      // Reopening the importer to add one more file must keep the project that
      // is already saved. Seed the working set from the Profile Files shelf
      // when this session has not collected anything yet, so a new stylesheet
      // can reconnect to the existing HTML instead of looking like an orphan.
      const savedRows = files ?? [];
      const base: ProjectFile[] = pending.length
        ? pending
        : savedRows.map((row) => ({
            path: row.path || row.name,
            name: row.name,
            kind: row.kind,
            size: row.size ?? 0,
            text: isCodeFile(row) ? (row.content ?? "") : undefined,
          }));
      const baseUrls: Record<string, string> = pending.length
        ? urls
        : Object.fromEntries(
            savedRows
              .filter((row) => !isCodeFile(row) && row.url)
              .map((row) => [row.path || row.name, row.url]),
          );
      const savedEntry = savedRows.find((row) => row.entry)?.path ?? "";

      const candidates = stripSharedRoot([...base, ...collected]);
      const plan = buildImportedProject(candidates);
      if (!plan.entry) {
        setStatuses(fresh);
        setProject(plan);
        setError(
          "That project has no HTML file. Add an index.html (or open the ZIP) and try again.",
        );
        return;
      }

      setPending(candidates);
      setStatuses((current) => [
        ...current.filter(
          (row) => !fresh.some((next) => next.path === row.path),
        ),
        ...fresh,
      ]);
      await persist(
        candidates,
        plan,
        entry || savedEntry,
        new Set(collected.map((file) => file.path)),
        baseUrls,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Those files could not be read.");
    } finally {
      setReading(false);
    }
  }

  /**
   * Uploads every picture and font, saves the code, then rebuilds the project
   * with the permanent addresses so the preview is exactly what publishing
   * will produce.
   */
  async function persist(
    candidates: ProjectFile[],
    plan: ImportedProject,
    preferredEntry: string,
    /** files dropped in this batch: those are re-uploaded even if a URL exists */
    freshPaths: Set<string>,
    initialUrls: Record<string, string>,
  ) {
    const resolved: Record<string, string> = { ...initialUrls };
    setBusy("Uploading pictures and fonts…");
    for (const asset of plan.assets) {
      if (resolved[asset.path] && !freshPaths.has(asset.path)) {
        setStatus(asset.path, { status: "uploaded" });
        continue;
      }
      const file = candidates.find((candidate) => candidate.path === asset.path);
      if (!file?.bytes) {
        setStatus(asset.path, {
          status: "error",
          message: "The file's bytes were not read, so it could not be uploaded.",
        });
        continue;
      }
      const blob = blobFor(file);
      const problem = asset.kind === "font" ? fontFileProblem(blob) : imageFileProblem(blob);
      if (problem) {
        setStatus(asset.path, { status: "error", message: problem });
        continue;
      }
      try {
        const dimensions = asset.kind === "image" ? await measure(blob) : {};
        const postUrl = await generateUploadUrl({});
        const storageId = await uploadToStorage(postUrl, blob);
        const row = await registerAsset({
          storageId: storageId as Id<"_storage">,
          name: file.name,
          kind: asset.kind,
          path: asset.path,
          width: dimensions.width,
          height: dimensions.height,
        });
        resolved[asset.path] = row.url;
        setStatus(asset.path, { status: "uploaded" });
      } catch (err) {
        setStatus(asset.path, {
          status: "error",
          message: err instanceof Error ? err.message : "Upload failed.",
        });
      }
    }

    const codeFiles = candidates.filter((file) => isCodeFile(file));
    if (codeFiles.length) {
      setBusy("Saving your HTML, CSS and JavaScript…");
      try {
        const saved = await saveCode({
          files: codeFiles.map((file) => ({
            name: file.name,
            path: file.path,
            kind: file.kind as "html" | "css" | "js",
            content: file.text ?? "",
          })),
        });
        for (const file of codeFiles) setStatus(file.path, { status: "saved" });
        // keep the stored entry point in step with the one shown in the preview
        const chosen = saved.find(
          (row) =>
            row.kind === "html" && row.path === (preferredEntry || plan.entry),
        );
        if (chosen) await setEntryRow({ assetId: chosen._id as Id<"profileAssets"> });
      } catch (err) {
        const message = err instanceof Error ? err.message : "The code could not be saved.";
        setError(message);
        for (const file of codeFiles) setStatus(file.path, { status: "error", message });
      }
    }

    const rebuilt = buildImportedProject(candidates, resolved, preferredEntry || plan.entry);
    setUrls(resolved);
    setEntry(rebuilt.entry);
    setProject(rebuilt);
    setBusy(null);
    setTab("import");
    onNotice("Files imported. Choose what to do with the design below.");
  }

  function changeEntry(path: string) {
    setEntry(path);
    setProject((current) =>
      current ? buildImportedProject(pending, urls, path) : current,
    );
    const row = files?.find(
      (file) => file.kind === "html" && (file.path ?? file.name) === path,
    );
    if (row) {
      void setEntryRow({ assetId: row._id as Id<"profileAssets"> }).catch(() => {
        // the preview still shows the chosen page; saving the flag can be retried
      });
    }
  }

  function openSavedFile(file: ProfileFileRow) {
    if (isCodeFile(file)) {
      onOpenFile(file);
      onClose();
      return;
    }
    if (file.url) window.open(file.url, "_blank", "noopener,noreferrer");
  }

  if (!open) return null;

  const htmlFiles = pending.filter((file) => file.kind === "html");
  const errorCount = statuses.filter((row) => row.status === "error").length;

  return (
    <div
      className="importer-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="importer-window"
        role="dialog"
        aria-modal="true"
        aria-label="Import profile code files"
      >
        <div className="importer-head">
          <div>
            <b>Profile files</b>
            <p className="retro-meta" style={{ margin: 0 }}>
              Upload HTML, CSS and JavaScript — with the pictures, GIFs and fonts
              they use — and put the whole design on your profile.
            </p>
          </div>
          <button type="button" className="importer-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="importer-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "import"}
            className={tab === "import" ? "active" : ""}
            onClick={() => setTab("import")}
          >
            Import code files
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "files"}
            className={tab === "files" ? "active" : ""}
            onClick={() => setTab("files")}
          >
            Profile files {files?.length ? `(${files.length})` : ""}
          </button>
        </div>

        {tab === "files" ? (
          <ProfileFilesPanel
            files={files}
            onOpenFile={openSavedFile}
            onNotice={onNotice}
            handle={handle}
          />
        ) : (
          <div className="importer-body">
            <div
              className={`importer-drop${dragging ? " is-dragging" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                void addFiles(Array.from(event.dataTransfer.files));
              }}
            >
              <p>
                <b>Drop your profile files here</b>
                <br />
                <span className="retro-meta">
                  .html .htm .css .js .zip · PNG, JPG, WebP, AVIF, BMP, SVG · GIF
                  (stays animated) · WOFF2, WOFF, TTF, OTF
                </span>
              </p>
              <div className="importer-drop-actions">
                <Btn
                  variant="primary"
                  small
                  disabled={reading || Boolean(busy)}
                  onClick={() => picker.current?.click()}
                >
                  {reading ? "reading files…" : "Import Code Files"}
                </Btn>
                <span className="retro-meta">or drop several at once</span>
              </div>
              <input
                ref={picker}
                type="file"
                multiple
                hidden
                accept=".html,.htm,.css,.js,.mjs,.zip,image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp,image/svg+xml,.woff,.woff2,.ttf,.otf"
                onChange={(event) => {
                  void addFiles(Array.from(event.target.files ?? []));
                  event.target.value = "";
                }}
              />
            </div>

            {busy ? <Notice kind="info">{busy}</Notice> : null}
            {error ? <Notice>{error}</Notice> : null}

            {statuses.length ? (
              <div className="importer-status-list">
                {statuses.map((row) => (
                  <div key={row.path} className={`importer-status is-${row.status}`}>
                    <span className="importer-status-kind">{row.kind}</span>
                    <span className="importer-status-name" title={row.path}>
                      {row.path}
                    </span>
                    <span className="importer-status-size">{formatFileSize(row.size)}</span>
                    <span className="importer-status-state">
                      {row.status === "reading"
                        ? "reading…"
                        : row.status === "saved"
                          ? "saved"
                          : row.status === "uploaded"
                            ? "uploaded"
                            : row.status === "ignored"
                              ? "not supported"
                              : "failed"}
                    </span>
                    {row.message ? (
                      <span className="importer-status-message">{row.message}</span>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {errorCount ? (
              <p className="retro-meta">
                {errorCount} file{errorCount === 1 ? "" : "s"} failed. Everything
                else was kept; drop the failed file again to retry it.
              </p>
            ) : null}

            {project && project.entry && sanitized ? (
              <div className="importer-review">
                <div className="importer-review-head">
                  <div>
                    <b>Preview</b>
                    <p className="retro-meta" style={{ margin: 0 }}>
                      Entry page{" "}
                      <code>{project.entry}</code> · {project.files.length} files ·{" "}
                      {project.assets.length} pictures or fonts
                    </p>
                  </div>
                  {htmlFiles.length > 1 ? (
                    <label className="code-placement">
                      Entry point
                      <select value={entry} onChange={(event) => changeEntry(event.target.value)}>
                        {htmlFiles.map((file) => (
                          <option key={file.path} value={file.path}>
                            {file.path}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                </div>

                <div className="importer-preview">
                  <ProfileSandbox
                    html={sanitized.html}
                    css={sanitized.css}
                    js={sanitized.js}
                    title="Imported profile preview"
                    minHeight={180}
                  />
                </div>

                {codeNotes.length ? (
                  <details className="importer-warnings">
                    <summary>
                      {codeNotes.length} code note
                      {codeNotes.length === 1 ? "" : "s"} the clean-up will apply
                    </summary>
                    <ul>
                      {codeNotes.map((note, index) => (
                        <li key={index}>
                          line {note.line}: {note.message}
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}

                {project.missing.length || project.warnings.length ? (
                  <details className="importer-warnings" open>
                    <summary>
                      {project.warnings.length} note
                      {project.warnings.length === 1 ? "" : "s"} about this project
                    </summary>
                    <ul>
                      {project.warnings.slice(0, 12).map((warning, index) => (
                        <li key={`${warning.path}-${index}`}>
                          {warning.path ? <code>{warning.path}</code> : null}{" "}
                          {warning.message}
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}

                <div className="importer-options">
                  <div className="importer-option">
                    <b>Use as My Profile</b>
                    <p>Applies this design to your profile and saves it right away.</p>
                    <Btn
                      variant="primary"
                      small
                      disabled={Boolean(busy)}
                      onClick={() => {
                        if (!code) return;
                        if (
                          window.confirm(
                            "Apply this imported design to your profile now? Your current design is backed up first.",
                          )
                        ) {
                          onApply(code);
                          onClose();
                        }
                      }}
                    >
                      Use as my profile
                    </Btn>
                  </div>
                  <div className="importer-option">
                    <b>Open in Code Editor</b>
                    <p>Load the files into the HTML, CSS and JS tabs and tweak them first.</p>
                    <Btn
                      small
                      disabled={Boolean(busy)}
                      onClick={() => {
                        if (!code) return;
                        onOpenInEditor(code);
                        onClose();
                      }}
                    >
                      Open in editor
                    </Btn>
                  </div>
                  <div className="importer-option">
                    <b>Preview Only</b>
                    <p>See it on your profile without changing what is published.</p>
                    <Btn
                      small
                      disabled={Boolean(busy)}
                      onClick={() => {
                        if (!code) return;
                        onPreview(code);
                        onClose();
                      }}
                    >
                      Preview without saving
                    </Btn>
                  </div>
                  <div className="importer-option">
                    <b>Save as a Personal Theme</b>
                    <p>Keeps the design as a private layout you can switch back to.</p>
                    <Btn
                      small
                      disabled={Boolean(busy)}
                      onClick={() => {
                        if (!code) return;
                        onSaveTheme(code);
                        onClose();
                      }}
                    >
                      Save as personal theme
                    </Btn>
                  </div>
                  <div className="importer-option">
                    <b>Publish as a Community Theme</b>
                    <p>Shares the design in the gallery for others to equip.</p>
                    <Btn
                      small
                      disabled={Boolean(busy)}
                      onClick={() => {
                        if (!code) return;
                        if (
                          window.confirm(
                            "Publish this design to the community gallery? It becomes a layout other members can install.",
                          )
                        ) {
                          onPublishTheme(code);
                          onClose();
                        }
                      }}
                    >
                      Publish to gallery
                    </Btn>
                  </div>
                </div>

                {hasBackup ? (
                  <p className="retro-meta">
                    Applying anything here backs up your current design first.{" "}
                    <button type="button" className="retro-linkish" onClick={onRestore}>
                      Restore the previous version
                    </button>
                  </p>
                ) : null}
              </div>
            ) : null}

            <p className="retro-meta importer-foot">
              Nothing is applied until you choose one of the options above. The
              uploaded files stay in <b>Profile files</b>, so you can come back,
              reconnect a missing picture or re-import a file later.{" "}
              <button type="button" className="retro-linkish" onClick={onClose}>
                Cancel and keep my current design
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
