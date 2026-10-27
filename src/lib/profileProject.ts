import { unzipSync } from "fflate";

/**
 * Importing a profile project.
 *
 * Classic profile pages are not one file: they are an HTML document, a couple
 * of stylesheets, a script, and a folder of images and GIFs that all refer to
 * each other by relative name. This module reads those files, works out how
 * they point at each other, and rewrites every local reference to the address
 * the file will have on this site (Convex storage for pictures, a stored file
 * for code). The result is plain HTML/CSS/JS that the profile compiler already
 * understands — and because the rewrite happens here, the preview, the saved
 * profile and the published page all load the same files.
 *
 * It is deliberately free of DOM and React so the same functions run in the
 * editor and in the checks.
 */

export type ProjectFileKind = "html" | "css" | "js" | "image" | "font" | "other";

export type ProjectFile = {
  /** path inside the project, e.g. "css/style.css" (no leading slash) */
  path: string;
  name: string;
  kind: ProjectFileKind;
  size: number;
  /** decoded text for html/css/js */
  text?: string;
  /** raw bytes for pictures, GIFs and fonts, so they can be uploaded */
  bytes?: Uint8Array;
};

export type ProjectWarning = {
  /** the file the warning belongs to */
  path: string;
  message: string;
  severity: "warning" | "error";
};

export type ProjectAsset = { path: string; kind: "image" | "font" };

export type ImportedProject = {
  /** the HTML file the project starts from */
  entry: string;
  /** the `<body>` of the entry file, with local references rewritten */
  html: string;
  /** every stylesheet, in document order, with imports inlined */
  css: string;
  /** every script, in document order */
  js: string;
  /** project files that must be uploaded to get a permanent URL */
  assets: ProjectAsset[];
  /** asset paths the code actually refers to */
  referenced: string[];
  /** local references that point at a file the project does not contain */
  missing: string[];
  /** project files nothing refers to */
  unused: string[];
  warnings: ProjectWarning[];
  files: ProjectFile[];
};

const MAX_ZIP_BYTES = 25 * 1024 * 1024;
const MAX_ZIP_FILES = 300;
const MAX_FILE_CHARS = 150_000;

const IMAGE_EXTENSIONS = new Set([
  "png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "svg", "ico", "apng",
]);
const FONT_EXTENSIONS = new Set(["woff", "woff2", "ttf", "otf"]);
const TEXT_EXTENSIONS = new Set(["html", "htm", "css", "js", "mjs"]);

export function extensionOf(path: string): string {
  return /\.([a-z0-9]+)$/i.exec(path)?.[1]?.toLowerCase() ?? "";
}

export function projectFileName(path: string): string {
  const parts = normalizeProjectPath(path).split("/");
  return parts[parts.length - 1] || "file";
}

/**
 * A safe project path: forward slashes, no leading slash, no `..` segments.
 * This is also the key used to resolve one file's reference to another.
 */
export function normalizeProjectPath(raw: string): string {
  const value = String(raw ?? "")
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .replace(/^(\.\/)+/, "")
    .trim();
  const parts: string[] = [];
  for (const part of value.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      parts.pop();
      continue;
    }
    parts.push(part);
  }
  return parts.join("/").slice(0, 180);
}

export function kindForFile(path: string, mime = ""): ProjectFileKind {
  const ext = extensionOf(path);
  if (ext === "html" || ext === "htm") return "html";
  if (ext === "css") return "css";
  if (ext === "js" || ext === "mjs") return "js";
  if (IMAGE_EXTENSIONS.has(ext) || mime.startsWith("image/")) return "image";
  if (FONT_EXTENSIONS.has(ext) || mime.startsWith("font/")) return "font";
  return "other";
}

function directoryOf(path: string): string {
  const index = path.lastIndexOf("/");
  return index < 0 ? "" : path.slice(0, index);
}

/** Joins a reference onto the directory of the file that wrote it. */
export function resolveProjectPath(fromPath: string, reference: string): string {
  const clean = String(reference ?? "").split(/[?#]/)[0]?.trim() ?? "";
  if (!clean) return "";
  if (clean.startsWith("/")) return normalizeProjectPath(clean);
  const joined = directoryOf(fromPath)
    ? `${directoryOf(fromPath)}/${clean}`
    : clean;
  return normalizeProjectPath(joined);
}

/** True for references that are already absolute or not a project file. */
export function isAbsoluteReference(reference: string): boolean {
  const value = reference.trim();
  return (
    !value ||
    value.startsWith("#") ||
    value.startsWith("//") ||
    value.startsWith("data:") ||
    value.startsWith("blob:") ||
    value.startsWith("about:") ||
    /^[a-z][a-z0-9+.-]*:/i.test(value)
  );
}

type Lookup = {
  byPath: Map<string, ProjectFile>;
  byLowerPath: Map<string, ProjectFile>;
  byName: Map<string, ProjectFile[]>;
};

function makeLookup(files: ProjectFile[]): Lookup {
  const byPath = new Map<string, ProjectFile>();
  const byLowerPath = new Map<string, ProjectFile>();
  const byName = new Map<string, ProjectFile[]>();
  for (const file of files) {
    byPath.set(file.path, file);
    byLowerPath.set(file.path.toLowerCase(), file);
    const name = projectFileName(file.path).toLowerCase();
    byName.set(name, [...(byName.get(name) ?? []), file]);
  }
  return { byPath, byLowerPath, byName };
}

/** Finds the file a reference points at, tolerant of case and folder depth. */
function findFile(
  lookup: Lookup,
  fromPath: string,
  reference: string,
): ProjectFile | null {
  const raw = String(reference ?? "").trim();
  if (isAbsoluteReference(raw)) return null;
  const direct = resolveProjectPath(fromPath, raw);
  const exact = lookup.byPath.get(direct) ?? lookup.byLowerPath.get(direct.toLowerCase());
  if (exact) return exact;
  // A project exported by another tool often has an extra wrapper folder, so a
  // reference to "style.css" may really mean "mytheme/style.css". Accept a
  // unique basename match rather than reporting a file that is plainly there.
  const name = projectFileName(raw).toLowerCase();
  const candidates = lookup.byName.get(name) ?? [];
  return candidates.length === 1 ? candidates[0] : null;
}

/**
 * Strips the one shared top-level folder a ZIP usually adds.
 *
 * A project zipped from `my-profile/` arrives as `my-profile/index.html`,
 * `my-profile/style.css`; the references inside say `style.css`. Dropping the
 * wrapper keeps both views of the path true.
 */
export function stripSharedRoot(files: ProjectFile[]): ProjectFile[] {
  if (files.length === 0) return files;
  const roots = new Set(
    files.map((file) => (file.path.includes("/") ? file.path.split("/")[0] : "")),
  );
  if (roots.size !== 1) return files;
  const root = [...roots][0];
  if (!root) return files;
  const prefix = `${root}/`;
  if (!files.every((file) => file.path.startsWith(prefix))) return files;
  return files.map((file) => ({
    ...file,
    path: file.path.slice(prefix.length),
  }));
}

/** Picks the HTML file a project starts from. */
export function pickEntry(files: ProjectFile[], preferred?: string): string {
  const htmlFiles = files
    .filter((file) => file.kind === "html")
    .sort((a, b) => a.path.localeCompare(b.path));
  if (preferred) {
    const wanted = normalizeProjectPath(preferred).toLowerCase();
    const match = htmlFiles.find((file) => file.path.toLowerCase() === wanted);
    if (match) return match.path;
  }
  const index = htmlFiles.find(
    (file) => projectFileName(file.path).toLowerCase() === "index.html",
  );
  if (index) return index.path;
  const shortIndex = htmlFiles.find(
    (file) => projectFileName(file.path).toLowerCase() === "index.htm",
  );
  if (shortIndex) return shortIndex.path;
  return htmlFiles[0]?.path ?? "";
}

/** Decodes one uploaded file into a project file. */
export async function readProjectFile(file: File): Promise<ProjectFile> {
  const path = normalizeProjectPath(
    (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name,
  );
  const kind = kindForFile(path, file.type);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (TEXT_EXTENSIONS.has(extensionOf(path))) {
    return {
      path,
      name: projectFileName(path),
      kind,
      size: file.size,
      text: new TextDecoder().decode(bytes).slice(0, MAX_FILE_CHARS),
    };
  }
  return {
    path,
    name: projectFileName(path),
    kind,
    size: file.size,
    bytes,
  };
}

/** Reads a .zip project entirely in the browser (no server round-trip). */
export function filesFromZip(input: Uint8Array): ProjectFile[] {
  if (input.byteLength > MAX_ZIP_BYTES) {
    throw new Error(
      `That ZIP is ${Math.round(input.byteLength / 1024 / 1024)} MB. The limit is ${MAX_ZIP_BYTES / 1024 / 1024} MB.`,
    );
  }
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(input);
  } catch {
    throw new Error("That file is not a ZIP archive we can read, or it is encrypted.");
  }
  const names = Object.keys(entries);
  if (names.length > MAX_ZIP_FILES) {
    throw new Error(`That archive holds ${names.length} files; the limit is ${MAX_ZIP_FILES}.`);
  }
  const files: ProjectFile[] = [];
  let total = 0;
  const decoder = new TextDecoder();
  for (const name of names) {
    const bytes = entries[name];
    if (!bytes) continue;
    if (name.endsWith("/")) continue;
    const base = name.split("/").pop() ?? "";
    if (name.includes("__MACOSX") || base === ".DS_Store" || base.startsWith("._")) continue;
    const path = normalizeProjectPath(name);
    if (!path) continue;
    total += bytes.byteLength;
    if (total > MAX_ZIP_BYTES) {
      throw new Error("The unpacked project is larger than 25 MB. Trim the pictures and try again.");
    }
    const kind = kindForFile(path);
    if (kind === "other") {
      // Kept in the list so the importer can say which files it cannot use,
      // instead of appearing to have swallowed them.
      files.push({ path, name: base, kind, size: bytes.byteLength });
      continue;
    }
    if (kind === "html" || kind === "css" || kind === "js") {
      files.push({
        path,
        name: base,
        kind,
        size: bytes.byteLength,
        text: decoder.decode(bytes).slice(0, MAX_FILE_CHARS),
      });
    } else {
      files.push({ path, name: base, kind, size: bytes.byteLength, bytes });
    }
  }
  return stripSharedRoot(files);
}

function attributeMap(source: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(source))) {
    out[match[1].toLowerCase()] = (match[2] ?? match[3] ?? match[4] ?? "").trim();
  }
  return out;
}

function addWarning(
  warnings: ProjectWarning[],
  path: string,
  message: string,
  severity: "warning" | "error" = "warning",
) {
  if (warnings.length >= 60) return;
  warnings.push({ path, message, severity });
}

function cssUrlTargets(reference: string): string {
  return reference.trim().replace(/^["']|["']$/g, "");
}

/**
 * Rewrites `url(...)` references in a stylesheet or inline style attribute.
 * Pictures and fonts become their persistent address; a file the project does
 * not contain is reported once and neutralised so it cannot paint a broken box.
 */
function rewriteCssUrls(
  css: string,
  fromPath: string,
  lookup: Lookup,
  urls: Record<string, string>,
  referenced: Set<string>,
  missing: Set<string>,
  warnings: ProjectWarning[],
): string {
  return css.replace(
    /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi,
    (whole, _quote: string, raw: string) => {
      const reference = cssUrlTargets(raw);
      if (isAbsoluteReference(reference)) return whole;
      const file = findFile(lookup, fromPath, reference);
      if (!file) {
        const resolved = resolveProjectPath(fromPath, reference);
        missing.add(resolved);
        addWarning(
          warnings,
          fromPath,
          `The stylesheet points at “${reference}”, but the project has no such file. That background or font will not load.`,
        );
        return `url("about:blank")`;
      }
      if (file.kind !== "image" && file.kind !== "font") {
        addWarning(
          warnings,
          fromPath,
          `“${reference}” is a ${file.kind.toUpperCase()} file, so it cannot be used as a background or font.`,
        );
        return `url("about:blank")`;
      }
      referenced.add(file.path);
      const url = urls[file.path];
      return url ? `url("${url}")` : whole;
    },
  );
}

type CssPiece = { index: number; text: string };

/**
 * Turns the project's stylesheets into one document-order stylesheet.
 * Local `@import`s are inlined (so the file keeps working once uploaded) and a
 * cycle is cut with a warning instead of recursing.
 */
function collectCss(
  files: ProjectFile[],
  linked: { path: string; index: number }[],
  inlineStyles: CssPiece[],
  entryPath: string,
  lookup: Lookup,
  urls: Record<string, string>,
  referenced: Set<string>,
  missing: Set<string>,
  warnings: ProjectWarning[],
): string {
  const seen = new Set<string>();
  const pieces: CssPiece[] = [];
  let order = 0;

  function inlineFile(path: string, text: string, index: number, depth: number): void {
    if (depth > 6) {
      addWarning(warnings, path, "Imports are nested too deeply; the rest was not inlined.");
      return;
    }
    let css = text;
    css = css.replace(
      /@import\s+(?:url\(\s*)?(['"]?)([^'")\s;]+)\1\s*\)?\s*([^;]*);/gi,
      (whole, _quote: string, raw: string) => {
        if (isAbsoluteReference(raw)) return whole;
        const file = findFile(lookup, path, raw);
        if (!file || file.kind !== "css") {
          missing.add(resolveProjectPath(path, raw));
          addWarning(
            warnings,
            path,
            `The @import of “${raw}” was not found in the project, so those rules are missing.`,
          );
          return "";
        }
        if (seen.has(file.path)) return "";
        seen.add(file.path);
        inlineFile(file.path, file.text ?? "", index + 0.0001 * order++, depth + 1);
        return "";
      },
    );
    css = rewriteCssUrls(css, path, lookup, urls, referenced, missing, warnings);
    if (css.trim()) pieces.push({ index, text: `/* ${path} */\n${css.trim()}` });
  }

  // `<style>` blocks and linked stylesheets keep their document order, so the
  // cascade survives the move into one stylesheet.
  for (const piece of inlineStyles) {
    const body = rewriteCssUrls(
      piece.text,
      entryPath,
      lookup,
      urls,
      referenced,
      missing,
      warnings,
    );
    if (body.trim()) pieces.push({ index: piece.index, text: body.trim() });
  }
  for (const link of linked) {
    const file = lookup.byPath.get(link.path);
    if (!file) continue;
    seen.add(file.path);
    inlineFile(file.path, file.text ?? "", link.index, 0);
  }
  for (const file of files) {
    if (file.kind !== "css" || seen.has(file.path)) continue;
    seen.add(file.path);
    inlineFile(file.path, file.text ?? "", Number.MAX_SAFE_INTEGER - 1000 + order++, 0);
  }
  return pieces
    .sort((a, b) => a.index - b.index)
    .map((piece) => piece.text)
    .join("\n\n");
}

type ScriptPiece = { index: number; text: string };

function collectScripts(
  source: string,
  entryPath: string,
  lookup: Lookup,
  referenced: Set<string>,
  missing: Set<string>,
  warnings: ProjectWarning[],
): { html: string; scripts: ScriptPiece[] } {
  const scripts: ScriptPiece[] = [];
  const html = source.replace(
    /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,
    (whole, attributes: string, body: string, offset: number) => {
      const attrs = attributeMap(attributes);
      const type = (attrs.type ?? "").toLowerCase();
      if (type && !/javascript|ecmascript|module|^$/.test(type)) {
        addWarning(
          warnings,
          entryPath,
          `A <script> of type “${type}” is not JavaScript and was not imported.`,
        );
        return "";
      }
      const src = attrs.src ?? "";
      if (src) {
        if (isAbsoluteReference(src)) {
          addWarning(
            warnings,
            entryPath,
            `The script “${src}” is loaded from another site. Upload the .js file with the project instead — remote scripts are blocked.`,
          );
          return "";
        }
        const file = findFile(lookup, entryPath, src);
        if (!file || file.kind !== "js") {
          missing.add(resolveProjectPath(entryPath, src));
          addWarning(
            warnings,
            entryPath,
            `The page loads “${src}”, but the project has no such script.`,
            "error",
          );
          return "";
        }
        referenced.add(file.path);
        scripts.push({
          index: offset,
          text: `/* ${file.path} */\n${(file.text ?? "").trim()}`,
        });
        return "";
      }
      if (body.trim()) {
        scripts.push({ index: offset, text: body.trim() });
      }
      return "";
    },
  );
  return { html, scripts };
}

function rewriteHtmlReferences(
  html: string,
  entryPath: string,
  lookup: Lookup,
  urls: Record<string, string>,
  referenced: Set<string>,
  missing: Set<string>,
  warnings: ProjectWarning[],
): string {
  const rewritten = html.replace(
    /(\s)(src|href|poster|data-src|background|srcset)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (whole, space: string, name: string, _rawValue: string, dq: string, sq: string, uq: string) => {
      const value = (dq ?? sq ?? uq ?? "").trim();
      const attribute = name.toLowerCase();
      if (!value) return whole;
      // stylesheet links and scripts were handled as whole tags already
      if (attribute === "href" && /\.(css|js)([?#].*)?$/i.test(value)) return "";
      if (attribute === "srcset") {
        const parts = value.split(",").map((part) => {
          const candidate = part.trim();
          if (!candidate) return "";
          const [url, ...descriptor] = candidate.split(/\s+/);
          if (isAbsoluteReference(url)) return candidate;
          const file = findFile(lookup, entryPath, url);
          if (!file) {
            missing.add(resolveProjectPath(entryPath, url));
            addWarning(
              warnings,
              entryPath,
              `“${url}” is referenced in a srcset but is not in the project.`,
            );
            return "";
          }
          referenced.add(file.path);
          const resolved = urls[file.path] ?? url;
          return [resolved, ...descriptor].join(" ");
        });
        return parts.filter(Boolean).length
          ? `${space}${name}="${parts.filter(Boolean).join(", ")}"`
          : "";
      }
      if (isAbsoluteReference(value)) {
        if (attribute === "href" && /^https?:/i.test(value)) {
          return whole;
        }
        return whole;
      }
      const file = findFile(lookup, entryPath, value);
      if (!file) {
        // a link to another page of the original project cannot work here
        if (attribute === "href") {
          addWarning(
            warnings,
            entryPath,
            `“${value}” points at another page, which is not part of a single profile. The link was removed.`,
          );
          return "";
        }
        missing.add(resolveProjectPath(entryPath, value));
        addWarning(
          warnings,
          entryPath,
          `“${value}” is referenced but is not in the project, so the picture or file will not load.`,
        );
        return "";
      }
      if (file.kind === "html") {
        addWarning(
          warnings,
          entryPath,
          `“${value}” links to another HTML page; only the entry page is used for the profile.`,
        );
        return "";
      }
      if (file.kind !== "image" && file.kind !== "font") {
        return whole;
      }
      referenced.add(file.path);
      const resolved = urls[file.path];
      if (!resolved) return whole;
      return `${space}${name}="${resolved}"`;
    },
  );
  // inline style attributes may also carry background pictures
  return rewritten.replace(
    /(\sstyle\s*=\s*)(["'])([\s\S]*?)\2/gi,
    (whole, prefix: string, quote: string, body: string) => {
      if (!/url\(/i.test(body)) return whole;
      const css = rewriteCssUrls(
        body,
        entryPath,
        lookup,
        urls,
        referenced,
        missing,
        warnings,
      );
      return `${prefix}${quote}${css}${quote}`;
    },
  );
}

/**
 * Reads a project and produces the code a profile stores.
 *
 * Pass `urls` once the pictures and fonts have been uploaded: the keys are the
 * project paths from `assets`, the values their permanent addresses. Calling it
 * with no URLs is useful for the import summary (which files are needed, what
 * is missing) before anything is uploaded.
 */
export function buildImportedProject(
  input: ProjectFile[],
  urls: Record<string, string> = {},
  preferredEntry?: string,
): ImportedProject {
  const warnings: ProjectWarning[] = [];
  const normalized = input
    .map((file) => ({
      ...file,
      path: normalizeProjectPath(file.path || file.name),
      kind:
        file.kind === "other"
          ? kindForFile(file.path || file.name)
          : file.kind,
    }))
    .filter((file) => file.path);
  // A zip (or a folder picker) usually arrives wrapped in one folder; the
  // references inside do not mention it.
  const deduped = new Map<string, ProjectFile>();
  for (const file of stripSharedRoot(normalized)) {
    if (deduped.has(file.path)) {
      addWarning(
        warnings,
        file.path,
        `Two files share the name “${file.path}”; the first one was used.`,
      );
      continue;
    }
    deduped.set(file.path, file);
  }
  const files = [...deduped.values()];
  for (const file of files) {
    if (file.size > MAX_FILE_CHARS && file.text !== undefined) {
      addWarning(
        warnings,
        file.path,
        `“${file.path}” is larger than ${Math.round(MAX_FILE_CHARS / 1000)}k characters and was trimmed. Minify it or split it up.`,
      );
    }
  }
  const lookup = makeLookup(files);
  const entry = pickEntry(files, preferredEntry);
  const referenced = new Set<string>();
  const missing = new Set<string>();

  if (!entry) {
    return {
      entry: "",
      html: "",
      css: "",
      js: "",
      assets: [],
      referenced: [],
      missing: [],
      warnings: [
        {
          path: "",
          message:
            "The project has no .html file. Add one (usually index.html) and import again.",
          severity: "error",
        },
      ],
      unused: [],
      files,
    };
  }

  const entryFile = lookup.byPath.get(entry);
  const source = entryFile?.text ?? "";
  if (!source.trim()) {
    addWarning(warnings, entry, "The entry HTML file is empty.", "error");
  }

  // 1. Pull styles and scripts out of the document, in document order.
  const linked: { path: string; index: number }[] = [];
  const stylePieces: CssPiece[] = [];
  let stripped = "";
  let last = 0;
  // Scripts are left in place: they are collected from the whole document
  // afterwards, in the same order they appear here.
  const scan = /<style\b([^>]*)>([\s\S]*?)<\/style\s*>|<link\b([^>]*?)\/?>/gi;
  let match: RegExpExecArray | null;
  let order = 0;
  while ((match = scan.exec(source))) {
    stripped += source.slice(last, match.index);
    last = scan.lastIndex;
    order += 1;
    if (match[1] !== undefined) {
      if ((match[2] ?? "").trim()) {
        stylePieces.push({ index: order, text: match[2] });
      }
      continue;
    }
    const attrs = attributeMap(match[3] ?? "");
    const rel = (attrs.rel ?? "").toLowerCase();
    const href = attrs.href ?? "";
    if (!rel.split(/\s+/).includes("stylesheet") || !href) {
      continue;
    }
    if (isAbsoluteReference(href)) {
      if (/^https?:/i.test(href)) {
        addWarning(
          warnings,
          entry,
          `The stylesheet “${href}” is hosted somewhere else and was not imported. Download it, add the .css file to the project and import again.`,
        );
      }
      continue;
    }
    const file = findFile(lookup, entry, href);
    if (!file || file.kind !== "css") {
      missing.add(resolveProjectPath(entry, href));
      addWarning(
        warnings,
        entry,
        `index links “${href}”, but the project has no such stylesheet. Your design will look unstyled until it is added.`,
        "error",
      );
      continue;
    }
    referenced.add(file.path);
    linked.push({ path: file.path, index: order });
  }
  stripped += source.slice(last);

  const { html: withoutScripts, scripts } = collectScripts(
    stripped,
    entry,
    lookup,
    referenced,
    missing,
    warnings,
  );

  // 2. Keep only the body: the page chrome (head, doctype) belongs to the app.
  let body = withoutScripts;
  const bodyMatch = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(body);
  if (bodyMatch) body = bodyMatch[1];
  body = body
    .replace(/<!doctype[^>]*>/gi, "")
    .replace(/<\/?html\b[^>]*>/gi, "")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, "")
    .replace(/<meta\b[^>]*\/?>/gi, "")
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/<base\b[^>]*\/?>/gi, "");

  const css = collectCss(
    files,
    linked,
    stylePieces,
    entry,
    lookup,
    urls,
    referenced,
    missing,
    warnings,
  );

  const html = rewriteHtmlReferences(
    body,
    entry,
    lookup,
    urls,
    referenced,
    missing,
    warnings,
  );

  const js = scripts
    .sort((a, b) => a.index - b.index)
    .map((piece) => piece.text)
    .join("\n\n");

  const assets = files
    .filter((file) => file.kind === "image" || file.kind === "font")
    .map((file) => ({ path: file.path, kind: file.kind as "image" | "font" }));

  const unused = files
    .filter(
      (file) =>
        file.kind !== "html" && file.kind !== "css" && file.kind !== "js" &&
        !referenced.has(file.path),
    )
    .map((file) => file.path);

  for (const asset of assets) {
    if (urls[asset.path]) continue;
    // Only complain when the caller expected URLs: the first pass has none.
    if (Object.keys(urls).length > 0) {
      addWarning(
        warnings,
        asset.path,
        `“${asset.path}” has no permanent address yet, so references to it were left unchanged. Import it again to fix the picture.`,
        "error",
      );
    }
  }

  return {
    entry,
    html: html.trim(),
    css: css.trim(),
    js: js.trim(),
    assets,
    referenced: [...referenced].sort(),
    missing: [...missing].sort(),
    unused: unused.sort(),
    warnings,
    files,
  };
}

/** Human-readable summary for the import panel. */
export function projectSummary(project: ImportedProject): {
  files: number;
  assets: number;
  scripts: number;
  warnings: number;
  missing: number;
} {
  return {
    files: project.files.length,
    assets: project.assets.length,
    scripts: (project.js.match(/\/\* [^*]+\.(?:m?js) \*\//g) ?? []).length,
    warnings: project.warnings.length,
    missing: project.missing.length,
  };
}
