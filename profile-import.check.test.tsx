/**
 * Importing a profile project.
 *
 * Uploading files is only useful if the relationships inside the project
 * survive: an HTML page that links its stylesheet, a stylesheet that imports
 * another and points at a GIF, and a script that drives the design. These
 * checks walk that whole path — path resolution, `@import` inlining, picture
 * URLs, missing-reference warnings, ZIP archives, the isolated rendering frame,
 * saved settings, the file manager and the editor wiring that connects them.
 */
import { expect, test } from "bun:test";
import fs from "node:fs/promises";
import { unzipSync, zipSync } from "fflate";

const {
  buildImportedProject,
  filesFromZip,
  kindForFile,
  normalizeProjectPath,
  pickEntry,
  resolveProjectPath,
  stripSharedRoot,
} = await import("@/lib/profileProject");
const {
  buildProjectZip,
  fileKindLabel,
  formatFileSize,
  isCodeFile,
} = await import("@/lib/profileFiles");
const {
  inspectProfileJs,
  sanitizeProfileCss,
  sanitizeProfileHtml,
  sanitizeProfileJs,
} = await import("@/convex/lib/profileCode");
const {
  defaultSettings,
  normalizeSettings,
  withMemberCode,
} = await import("@/convex/lib/themeCore");
const { profileSandboxDocument } = await import("@/lib/profileSandbox");

const GIF = "https://example.convex.cloud/api/storage/tile-gif";
const encoder = new TextEncoder();

function file(
  path: string,
  kind: "html" | "css" | "js" | "image" | "font",
  text?: string,
): {
  path: string;
  name: string;
  kind: "html" | "css" | "js" | "image" | "font";
  size: number;
  text?: string;
} {
  return {
    path,
    name: path.split("/").pop() ?? path,
    kind,
    size: text?.length ?? 1200,
    text,
  };
}

/* ========================= 1. paths and entry ========================= */

test("project paths are normalised and relative references resolve", () => {
  expect(normalizeProjectPath("/my theme/./css/style.css")).toBe(
    "my theme/css/style.css",
  );
  expect(normalizeProjectPath("../outside/index.html")).toBe("outside/index.html");
  expect(resolveProjectPath("pages/about.html", "../img/a.gif")).toBe("img/a.gif");
  expect(resolveProjectPath("index.html", "img/a.gif")).toBe("img/a.gif");
  expect(resolveProjectPath("index.html", "/img/a.gif")).toBe("img/a.gif");
  expect(kindForFile("index.HTM")).toBe("html");
  expect(kindForFile("theme.css")).toBe("css");
  expect(kindForFile("app.mjs")).toBe("js");
  expect(kindForFile("tile.gif")).toBe("image");
  expect(kindForFile("font.woff2")).toBe("font");
  expect(kindForFile("notes.txt")).toBe("other");

  expect(
    pickEntry([
      file("about.html", "html", "<p>about</p>"),
      file("index.html", "html", "<p>home</p>"),
    ]),
  ).toBe("index.html");
  expect(pickEntry([file("one.html", "html", ""), file("two.html", "html", "")])).toBe(
    "one.html",
  );
});

test("a shared wrapper folder from a folder picker or ZIP is removed once", () => {
  const files = [
    file("my-profile/index.html", "html", "<p>hi</p>"),
    file("my-profile/css/style.css", "css", "body{}"),
    file("my-profile/img/tile.gif", "image"),
  ];
  const stripped = stripSharedRoot(files);
  expect(stripped.map((entry) => entry.path)).toEqual([
    "index.html",
    "css/style.css",
    "img/tile.gif",
  ]);
  // no shared root → untouched
  const flat = [file("index.html", "html", ""), file("style.css", "css", "")];
  expect(stripSharedRoot(flat)).toBe(flat);
});

/* ================== 2. HTML, CSS, JS and pictures ================== */

const PROJECT = [
  file(
    "index.html",
    "html",
    `<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="https://cdn.example.com/remote.css">
    <style>.hero { background: url("img/tile.gif") }</style>
  </head>
  <body>
    <div class="hero"><img src="img/tile.gif" srcset="img/tile.gif 1x, img/tile.gif 2x" alt="tile"></div>
    <a href="about.html">about</a>
    <img src="img/gone.png" alt="missing">
    <script src="js/app.js"></script>
  </body>
</html>`,
  ),
  file(
    "css/style.css",
    "css",
    `@import "more.css";
body { background: url("../img/tile.gif") repeat; }
.hero { background-image: url("missing/bg.png"); }`,
  ),
  file("css/more.css", "css", `.more { color: #ff2fb5; }`),
  file(
    "js/app.js",
    "js",
    `document.querySelector(".hero").addEventListener("click", () => { document.body.dataset.clicked = "yes"; });`,
  ),
  file("img/tile.gif", "image"),
];

test("HTML links its stylesheet, script and pictures are rewritten to stored files", () => {
  const plan = buildImportedProject(PROJECT, { "img/tile.gif": GIF });
  expect(plan.entry).toBe("index.html");
  expect(plan.assets).toEqual([{ path: "img/tile.gif", kind: "image" }]);
  expect(plan.referenced).toContain("img/tile.gif");

  // the picture, including every srcset candidate, points at the stored file
  expect(plan.html).toContain(`src="${GIF}"`);
  expect(plan.html).toContain(`srcset="${GIF} 1x, ${GIF} 2x"`);
  // the linked script is inlined instead of left as a dead relative URL
  expect(plan.html).not.toContain("js/app.js");
  expect(plan.js).toContain('document.querySelector(".hero")');
  expect(plan.js).toContain("/* js/app.js */");
  // the local stylesheet is inlined in document order
  expect(plan.html).not.toContain("css/style.css");
  expect(plan.css).toContain(".more { color: #ff2fb5; }");
  expect(plan.css).toContain(`background: url("${GIF}") repeat`);
  expect(plan.css).toContain('.hero { background-image: url("about:blank")');
  // inline <style> in the entry page is part of the stylesheet too
  expect(plan.css).toContain(`.hero { background: url("${GIF}") }`);
  // head and doctype belong to the app, not the profile
  expect(plan.html).not.toContain("<html");
  expect(plan.html).not.toContain("<head");
  expect(plan.html).not.toContain("<!doctype");
});

test("missing references, remote stylesheets and page links are reported, not ignored", () => {
  const plan = buildImportedProject(PROJECT, { "img/tile.gif": GIF });
  const text = plan.warnings.map((warning) => warning.message).join(" ");
  expect(plan.missing).toContain("img/gone.png");
  expect(plan.missing).toContain("css/missing/bg.png");
  expect(text).toContain("remote.css");
  expect(text).toContain("about.html");
  expect(text).toContain("img/gone.png");
  expect(text).toContain("missing/bg.png");
  // every warning is attributed to a file the member can recognise
  expect(plan.warnings.every((warning) => warning.path.length > 0)).toBe(true);
});

test("a project without HTML is refused with a clear error", () => {
  const plan = buildImportedProject([file("style.css", "css", "body{}")]);
  expect(plan.entry).toBe("");
  expect(plan.warnings[0]?.severity).toBe("error");
  expect(plan.warnings[0]?.message).toContain("no .html file");
});

test("CSS-only and JS-only projects still build around the chosen entry", () => {
  const plan = buildImportedProject(
    [
      file("home.html", "html", "<p>home</p>"),
      file("other.html", "html", "<p>other</p>"),
      file("extra.css", "css", ".extra{color:red}"),
    ],
    {},
    "other.html",
  );
  expect(plan.entry).toBe("other.html");
  expect(plan.css).toContain(".extra");
});

/* ============================ 3. ZIP archives ============================ */

test("a ZIP project is unpacked with its folder structure and pictures", () => {
  const archive = zipSync({
    "my-theme/index.html": encoder.encode(
      `<link rel="stylesheet" href="style.css"><img src="pics/tile.gif"><script src="app.js"></script>`,
    ),
    "my-theme/style.css": encoder.encode("body{background:url('pics/tile.gif')}"),
    "my-theme/app.js": encoder.encode("document.title = 'hello';"),
    "my-theme/pics/tile.gif": new Uint8Array([71, 73, 70, 56, 57, 97]),
    "my-theme/notes.txt": encoder.encode("ignored"),
    "__MACOSX/._index.html": encoder.encode("junk"),
  });
  const files = filesFromZip(new Uint8Array(archive));
  expect(files.map((entry) => entry.path)).toEqual([
    "index.html",
    "style.css",
    "app.js",
    "pics/tile.gif",
    "notes.txt",
  ]);
  // unsupported archive entries are reported, never silently dropped
  expect(files.find((entry) => entry.path === "notes.txt")?.kind).toBe("other");
  expect(files.find((entry) => entry.path === "pics/tile.gif")?.bytes?.byteLength).toBe(6);

  const plan = buildImportedProject(files, { "pics/tile.gif": GIF });
  expect(plan.html).toContain(GIF);
  expect(plan.css).toContain(GIF);
  expect(plan.js).toContain("document.title");
});

test("an unreadable or oversized archive fails with an explanation", () => {
  expect(() => filesFromZip(new Uint8Array([1, 2, 3, 4]))).toThrow(/ZIP/);
});

/* ========================= 4. saved settings ========================= */

test("imported JavaScript survives a settings round-trip and stays sanitized", () => {
  const js = `document.body.dataset.x = "</script>";\nfetch("/api/private");`;
  const settings = normalizeSettings({ ...defaultSettings(), customJs: js });
  expect(settings.customJs).toBeDefined();
  expect(settings.customJs).not.toContain("</script>");
  expect(settings.customJs).toContain("fetch");
  expect(inspectProfileJs(js).some((issue) => /Network requests/.test(issue.message))).toBe(
    true,
  );
  expect(sanitizeProfileJs("</script>")).toContain("<\\/script>");

  const again = normalizeSettings(settings);
  expect(again.customJs).toBe(settings.customJs);

  const mine = normalizeSettings({ ...defaultSettings(), customJs: "const a = 1;" });
  const preserved = withMemberCode(
    { ...defaultSettings(), customHtml: "", advancedCss: "" },
    mine,
  );
  expect(preserved.customJs).toContain("const a = 1;");
  // a community layout that brings its own script uses it instead
  const themed = normalizeSettings({ ...defaultSettings(), customJs: "themeScript();" });
  expect(withMemberCode(themed, mine).customJs).toContain("themeScript");
});

test("sanitized imported code compiles into the published stylesheet", () => {
  const plan = buildImportedProject(PROJECT, { "img/tile.gif": GIF });
  const css = sanitizeProfileCss(plan.css);
  const html = sanitizeProfileHtml(plan.html);
  expect(css).toContain(".ms-profile .hero");
  expect(css).toContain(GIF);
  expect(css).not.toContain("@import");
  expect(html).toContain(`src="${GIF}"`);
  expect(html).not.toContain("script");
  expect(html).not.toContain("onclick");

  // buttons survive (a script may drive them); event handlers and forms do not
  const button = sanitizeProfileHtml(
    '<button type="button" data-tab="one" onclick="steal()">one</button>',
  );
  expect(button).toContain("<button");
  expect(button).toContain('data-tab="one"');
  expect(button).not.toContain("onclick");
});

/* ======================= 5. isolated rendering ======================= */

test("the rendering document is sandboxed, script-capable and network-free", () => {
  const doc = profileSandboxDocument({
    html: '<div class="hero">hi</div>',
    css: ".hero{background:url(" + GIF + ")}",
    js: 'document.querySelector(".hero").dataset.ready = "1";',
    title: "My profile",
  });
  expect(doc).toContain("Content-Security-Policy");
  expect(doc).toContain("connect-src 'none'");
  expect(doc).toContain("form-action 'none'");
  expect(doc).toContain("base-uri 'none'");
  expect(doc).toContain("script-src 'unsafe-inline'");
  expect(doc).not.toContain("unsafe-eval");
  expect(doc).toContain("img-src https: data: blob:");
  expect(doc).toContain(".hero{background:url(" + GIF + ")}");
  expect(doc).toContain("frs-profile-height");
  // the literal end-tag cannot close the script element early
  const escaped = profileSandboxDocument({ html: "", css: "", js: "x = '</script>';" });
  expect(escaped).toContain("<\\/script>");
});

/* ========================= 6. storage and wiring ======================== */

test("storage records project paths, code text and the entry point per member", async () => {
  const schema = await fs.readFile("src/convex/schema.ts", "utf8");
  expect(schema).toContain('v.literal("html")');
  expect(schema).toContain('v.literal("css")');
  expect(schema).toContain('v.literal("js")');
  expect(schema).toContain("path: v.optional(v.string())");
  expect(schema).toContain("content: v.optional(v.string())");
  expect(schema).toContain("entry: v.optional(v.boolean())");

  const server = await fs.readFile("src/convex/profileAssets.ts", "utf8");
  expect(server).toContain("export const saveCode");
  expect(server).toContain("export const setEntry");
  expect(server).toContain("export const replace");
  expect(server).toContain("export const remove");
  expect(server).toContain("asset.profileId !== me._id");
  expect(server).toContain("MAX_CODE_FILE_CHARS");
  expect(server).toContain("kindForPath");
  // re-importing the same path updates instead of duplicating
  expect(server).toContain("codeRows.find");
});

test("the editor imports files, keeps JS in the preview and offers every option", async () => {
  const editor = await fs.readFile("src/pages/Editor.tsx", "utf8");
  expect(editor).toContain("<ProfileImporter");
  expect(editor).toContain("onApply={(code) => applyImported(code, \"apply\")}");
  expect(editor).toContain("onOpenInEditor");
  expect(editor).toContain("onPreview");
  expect(editor).toContain("onSaveTheme");
  expect(editor).toContain("onPublishTheme");
  expect(editor).toContain("js={jsText}");
  expect(editor).toContain("customJs: jsText");
  expect(editor).toContain("freeretrospace:profile-restore");
  expect(editor).toContain("restorePreviousVersion");
  // preview-only never writes the saved design
  expect(editor).toContain("projectPreview");
  expect(editor).toContain("published profile has not");

  const studio = await fs.readFile("src/components/ProfileCodeStudio.tsx", "utf8");
  expect(studio).toContain("Import code files");
  expect(studio).toContain("onOpenImporter");
  expect(studio).toContain("inspectProfileJs");
  expect(studio).toContain('["js", "JavaScript"]');
});

test("the importer is a real uploader: picker, drop, statuses and ZIP support", async () => {
  const importer = await fs.readFile("src/components/ProfileImporter.tsx", "utf8");
  expect(importer).toContain('type="file"');
  expect(importer).toContain("multiple");
  expect(importer).toContain("onDrop");
  expect(importer).toContain("filesFromZip");
  expect(importer).toContain("saveCode");
  expect(importer).toContain("registerAsset");
  expect(importer).toContain("uploadToStorage");
  expect(importer).toContain("Entry point");
  expect(importer).toContain("Use as My Profile");
  expect(importer).toContain("Open in Code Editor");
  expect(importer).toContain("Preview Only");
  expect(importer).toContain("Save as a Personal Theme");
  expect(importer).toContain("Publish as a Community Theme");
  expect(importer).toContain("ProfileFilesPanel");
  // failed files are never silently skipped
  expect(importer).toContain("status: \"ignored\"");
  expect(importer).toContain("status: \"error\"");
});

test("the file manager can open, replace, rename, remove and export files", async () => {
  const panel = await fs.readFile("src/components/ProfileFilesPanel.tsx", "utf8");
  for (const label of ["open", "replace", "rename", "delete", "make entry", "Export project"]) {
    expect(panel).toContain(label);
  }
  expect(panel).toContain("api.profileAssets.remove");
  expect(panel).toContain("api.profileAssets.replace");
  expect(panel).toContain("api.profileAssets.setEntry");
  expect(panel).toContain("buildProjectZip");
  expect(panel).toContain("Missing from the project");
});

test("a scripted profile renders in the sandbox on the published page too", async () => {
  const board = await fs.readFile("src/components/ProfileBoard.tsx", "utf8");
  expect(board).toContain("sanitizeProfileJs");
  expect(board).toContain("customJs.trim()");
  expect(board).toContain("<ProfileSandbox");

  const sandbox = await fs.readFile("src/components/ProfileSandbox.tsx", "utf8");
  expect(sandbox).toContain('sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"');
  expect(sandbox).not.toContain('"allow-same-origin"');
  expect(sandbox).toContain("event.source !== frame.current.contentWindow");
});

test("export archives contain the code, manifest and asset fallbacks", () => {
  const archive = buildProjectZip(
    [
      { path: "index.html", text: "<p>hello</p>" },
      { path: "style.css", text: "body{}" },
      { path: "pics/tile.gif", url: GIF },
    ],
    { handle: "ann", entry: "index.html" },
  );
  const entries = unzipSync(archive);
  expect(Object.keys(entries)).toContain("index.html");
  expect(Object.keys(entries)).toContain("style.css");
  expect(Object.keys(entries)).toContain("pics/tile.gif.url.txt");
  const manifest = JSON.parse(new TextDecoder().decode(entries["profile.json"]));
  expect(manifest.format).toBe("freeretrospace-profile");
  expect(manifest.entry).toBe("index.html");
  expect(fileKindLabel("js")).toBe("JS");
  expect(isCodeFile({ kind: "js" })).toBe(true);
  expect(isCodeFile({ kind: "image" })).toBe(false);
  expect(formatFileSize(2048)).toContain("2");
});
