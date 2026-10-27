import { CodeEditor, type CodeEditorHandle } from "@/components/CodeEditor";
import { Btn, Notice } from "@/components/retro";
import {
  CODE_SNIPPETS,
  SAMPLE_PROFILE_CSS,
  SAMPLE_PROFILE_HTML,
  type CodeSnippet,
} from "@/lib/profileCodeSamples";
import {
  combineProfileCode,
  inspectProfileCss,
  inspectProfileHtml,
  inspectProfileJs,
  splitCombinedCode,
} from "@/convex/lib/profileCode";
import type { ProfileFileRow } from "@/lib/profileFiles";
import { useMemo, useRef, useState } from "react";

export type ProfileAssetRow = ProfileFileRow;

export type CodeTab = "html" | "css" | "js" | "single";

type Props = {
  html: string;
  css: string;
  js: string;
  onHtmlChange: (value: string) => void;
  onCssChange: (value: string) => void;
  onJsChange: (value: string) => void;
  onOpenImporter: () => void;
  tab: CodeTab;
  onTabChange: (tab: CodeTab) => void;
  assets: ProfileAssetRow[] | undefined;
  uploading: { kind: "image" | "font"; percent: number } | null;
  onUpload: (file: File, kind: "image" | "font") => void;
  onDeleteAsset: (asset: ProfileAssetRow) => void;
  onNotice: (message: string) => void;
  onSave: () => void;
  onResetCode: () => void;
  placement: "top" | "left" | "bottom";
  onPlacementChange: (value: "top" | "left" | "bottom") => void;
  /** a stable per-member key for the on-device backup */
  backupKey: string;
};

function formatForFont(url: string): string {
  const extension = /\.([a-z0-9]+)(?:\?|$)/i.exec(url)?.[1]?.toLowerCase();
  if (extension === "woff2") return "woff2";
  if (extension === "woff") return "woff";
  if (extension === "otf") return "opentype";
  return "truetype";
}

function readBackup(
  key: string,
): { html: string; css: string; js?: string; at: number } | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      html?: unknown;
      css?: unknown;
      js?: unknown;
      at?: unknown;
    };
    if (typeof parsed.html !== "string" || typeof parsed.css !== "string") return null;
    return {
      html: parsed.html,
      css: parsed.css,
      js: typeof parsed.js === "string" ? parsed.js : undefined,
      at: typeof parsed.at === "number" ? parsed.at : 0,
    };
  } catch {
    return null;
  }
}

/**
 * The "My code" panel: a real editor for HTML and CSS, the asset shelf and the
 * starter snippets. Both the editor preview and the published profile use the
 * same compiler, so what is typed here is what visitors see.
 */
export function ProfileCodeStudio({
  html,
  css,
  js,
  onHtmlChange,
  onCssChange,
  onJsChange,
  onOpenImporter,
  tab,
  onTabChange,
  assets,
  uploading,
  onUpload,
  onDeleteAsset,
  onNotice,
  onSave,
  onResetCode,
  placement,
  onPlacementChange,
  backupKey,
}: Props) {
  const htmlEditor = useRef<CodeEditorHandle>(null);
  const cssEditor = useRef<CodeEditorHandle>(null);
  const jsEditor = useRef<CodeEditorHandle>(null);
  const singleEditor = useRef<CodeEditorHandle>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const fontInput = useRef<HTMLInputElement>(null);
  // One-document mode edits both fields at once. The last emitted pair is
  // remembered, so typing keeps the exact text (and the cursor), while an
  // external change — undo, opening a layout, restoring a backup — rebuilds
  // the combined document from the new fields instead of showing stale code.
  const [combinedEdit, setCombinedEdit] = useState<{
    text: string;
    html: string;
    css: string;
  } | null>(null);
  const single = useMemo(() => {
    if (
      combinedEdit &&
      combinedEdit.html === html &&
      combinedEdit.css === css
    ) {
      return combinedEdit.text;
    }
    return combineProfileCode(html, css);
  }, [combinedEdit, html, css]);
  const [backup, setBackup] = useState(() => readBackup(backupKey));
  // the shelf in this panel is for pictures and fonts; imported HTML, CSS and
  // JS files are listed in the Profile Files manager instead
  const mediaAssets = useMemo(
    () => assets?.filter((asset) => asset.kind === "image" || asset.kind === "font"),
    [assets],
  );

  const htmlIssues = useMemo(() => inspectProfileHtml(html), [html]);
  const cssIssues = useMemo(() => inspectProfileCss(css), [css]);
  const jsIssues = useMemo(() => inspectProfileJs(js), [js]);
  const singleParts = useMemo(() => splitCombinedCode(single), [single]);
  const singleIssues = useMemo(() => {
    if (!single.trim()) return [];
    const styleBlock = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
    const matches = [...single.matchAll(styleBlock)];
    const htmlOnly = single.replace(styleBlock, (block) =>
      block.replace(/[^\n]/g, ""),
    );
    const htmlNotes = inspectProfileHtml(htmlOnly);
    const cssNotes = matches.flatMap((match) => {
      const body = match[1] ?? "";
      const contentStart =
        (match.index ?? 0) + match[0].indexOf(">") + 1;
      const lineOffset = single.slice(0, contentStart).split("\n").length - 1;
      return inspectProfileCss(body).map((issue) => ({
        ...issue,
        line: issue.line + lineOffset,
      }));
    });
    return [...htmlNotes, ...cssNotes].sort((a, b) => a.line - b.line);
  }, [single]);

  function changeSingle(value: string) {
    const parts = splitCombinedCode(value);
    setCombinedEdit({ text: value, html: parts.html, css: parts.css });
    onHtmlChange(parts.html);
    onCssChange(parts.css);
  }

  function appendCss(snippet: string) {
    if (tab === "css" && cssEditor.current) {
      cssEditor.current.insert(`\n${snippet}`);
      return;
    }
    onCssChange(css.trim() ? `${css}\n\n${snippet}` : snippet);
  }

  function appendJs(snippet: string) {
    if (tab === "js" && jsEditor.current) {
      jsEditor.current.insert(`\n${snippet}`);
      return;
    }
    onJsChange(js.trim() ? `${js}\n\n${snippet}` : snippet);
  }

  function appendHtml(snippet: string) {
    if (tab === "html" && htmlEditor.current) {
      htmlEditor.current.insert(`\n${snippet}`);
      return;
    }
    onHtmlChange(html.trim() ? `${html}\n\n${snippet}` : snippet);
  }

  function insertSnippet(snippet: CodeSnippet) {
    if (tab === "single") {
      const block = [
        snippet.html ?? "",
        snippet.css ? `<style>\n${snippet.css}\n</style>` : "",
      ]
        .filter(Boolean)
        .join("\n\n");
      singleEditor.current?.insert(`\n${block}`);
      onNotice(`Inserted “${snippet.label}”.`);
      return;
    }
    if (snippet.html) appendHtml(snippet.html);
    if (snippet.css) appendCss(snippet.css);
    if (snippet.js) appendJs(snippet.js);
    onNotice(
      `Inserted “${snippet.label}”${snippet.html && snippet.css ? " into both tabs" : ""}.`,
    );
  }

  function loadSample() {
    if (
      !window.confirm(
        "Load the full decorated sample? It replaces the HTML and CSS currently in the editor. Your saved profile is untouched until you press Save.",
      )
    ) {
      return;
    }
    onHtmlChange(SAMPLE_PROFILE_HTML);
    onCssChange(SAMPLE_PROFILE_CSS);
    setCombinedEdit({
      text: combineProfileCode(SAMPLE_PROFILE_HTML, SAMPLE_PROFILE_CSS),
      html: SAMPLE_PROFILE_HTML,
      css: SAMPLE_PROFILE_CSS,
    });
    onNotice("Sample profile loaded — press Save to put it on your profile.");
  }

  function insertAsset(asset: ProfileAssetRow) {
    const alt = asset.name.replace(/["<>]/g, "").slice(0, 120);
    const dimensions =
      asset.width && asset.height
        ? ` width="${asset.width}" height="${asset.height}"`
        : "";
    if (asset.kind === "font") {
      const family = asset.name.replace(/\.[a-z0-9]+$/i, "").replace(/["\\]/g, "") || "My font";
      const fontFace = `@font-face {\n  font-family: "${family}";\n  src: url("${asset.url}") format("${formatForFont(asset.url)}");\n  font-display: swap;\n}`;
      if (tab === "single") {
        singleEditor.current?.insert(`\n<style>\n${fontFace}\n</style>`);
      } else {
        appendCss(fontFace);
      }
      onNotice(`Font loaded as “${family}” — use font-family: "${family}".`);
      return;
    }
    if (tab === "html") {
      htmlEditor.current?.insert(
        `\n<img src="${asset.url}" alt="${alt}"${dimensions} />`,
      );
    } else if (tab === "css") {
      cssEditor.current?.insert(`\nurl("${asset.url}")`);
    } else if (tab === "js") {
      jsEditor.current?.insert(`\n"${asset.url}"`);
    } else {
      singleEditor.current?.insert(
        `\n<img src="${asset.url}" alt="${alt}"${dimensions} />`,
      );
    }
    onNotice("Picture inserted at the cursor.");
  }

  async function copy(value: string, what: string) {
    try {
      await navigator.clipboard.writeText(value);
      onNotice(`${what} copied.`);
    } catch {
      onNotice("The browser blocked the clipboard. Select the text and copy it by hand.");
    }
  }

  function saveBackup() {
    try {
      const snapshot = { html, css, js, at: Date.now() };
      window.localStorage.setItem(backupKey, JSON.stringify(snapshot));
      setBackup(snapshot);
      onNotice("Backup saved on this device. Restore it if a change goes wrong.");
    } catch {
      onNotice("This browser would not let the page save a local backup.");
    }
  }

  function restoreBackup() {
    if (!backup) return;
    if (!window.confirm("Replace the code in the editor with your on-device backup?")) return;
    onHtmlChange(backup.html);
    onCssChange(backup.css);
    if (typeof backup.js === "string") onJsChange(backup.js);
    setCombinedEdit({
      text: combineProfileCode(backup.html, backup.css),
      html: backup.html,
      css: backup.css,
    });
    onNotice("Backup restored in the editor — press Save to apply it to your profile.");
  }

  function deleteAsset(asset: ProfileAssetRow) {
    if (
      !window.confirm(
        `Delete “${asset.name}” from your asset shelf? Any HTML or CSS still pointing at it will lose the picture or font.`,
      )
    ) {
      return;
    }
    onDeleteAsset(asset);
  }

  const issueCount =
    tab === "single"
      ? singleIssues.length
      : tab === "html"
        ? htmlIssues.length
        : tab === "css"
          ? cssIssues.length
          : tab === "js"
            ? jsIssues.length
            : htmlIssues.length + cssIssues.length + jsIssues.length;

  return (
    <div className="code-studio">
      <div className="code-studio-top">
        <div className="code-tabs" role="tablist" aria-label="Code editor tabs">
          {(
            [
              ["html", "HTML"],
              ["css", "CSS"],
              ["js", "JavaScript"],
              ["single", "Single file"],
            ] as [CodeTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? "active" : ""}
              onClick={() => onTabChange(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className={`code-studio-status${issueCount ? " has-issues" : ""}`}>
          {issueCount
            ? `${issueCount} note${issueCount === 1 ? "" : "s"}`
            : "no problems found"}
        </span>
        <label className="code-placement">
          My code box
          <select
            value={placement}
            onChange={(event) =>
              onPlacementChange(
                event.target.value as "top" | "left" | "bottom",
              )
            }
          >
            <option value="top">above the sections</option>
            <option value="left">in the left column</option>
            <option value="bottom">at the end of the page</option>
          </select>
        </label>
      </div>

      {tab === "html" ? (
        <>
          <p className="retro-meta code-studio-help">
            Build any section you like: headings, lists, tables, figures, image
            galleries, stamps, details panels, links and audio. Classes and
            ids are yours and can be styled in the CSS tab.
          </p>
          <CodeEditor
            ref={htmlEditor}
            value={html}
            onChange={onHtmlChange}
            language="html"
            label="Profile HTML"
            rows={16}
            issues={htmlIssues}
            meta={`${html.length.toLocaleString()} characters`}
            placeholder={`<section class="hero">\n  <h2>welcome to my page</h2>\n  <img src="https://…/sticker.gif" alt="sticker" />\n</section>`}
          />
        </>
      ) : null}

      {tab === "css" ? (
        <>
          <p className="retro-meta code-studio-help">
            Modern CSS is welcome: Grid, Flexbox, absolute positioning,
            gradients, layered and tiled backgrounds, custom properties,
            <code> calc()</code>, <code>@font-face</code>, <code>@keyframes</code>,
            media queries and font-provider <code>@import</code>s.
          </p>
          <CodeEditor
            ref={cssEditor}
            value={css}
            onChange={onCssChange}
            language="css"
            label="Profile CSS"
            rows={16}
            issues={cssIssues}
            meta={`${css.length.toLocaleString()} characters`}
            placeholder={`@import url("https://fonts.googleapis.com/css2?family=VT323&display=swap");\n\nbody {\n  background: #160b26 url("https://…/tile.gif") repeat;\n  font-family: "VT323", monospace;\n}\n\n.grid3 {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n}`}
          />
        </>
      ) : null}

      {tab === "js" ? (
        <>
          <p className="retro-meta code-studio-help">
            JavaScript runs inside an isolated profile frame: it can change the
            profile it lives in, but it cannot read this site's login, storage
            or other pages, and network requests, popups from code and forms
            are blocked. Browser storage and dialogs are also unavailable;
            report problems with a visible panel instead.
          </p>
          <CodeEditor
            ref={jsEditor}
            value={js}
            onChange={onJsChange}
            language="js"
            label="Profile JavaScript"
            rows={16}
            issues={jsIssues}
            meta={`${js.length.toLocaleString()} characters`}
            placeholder={`// A tiny gallery: clicking a picture swaps the big one.\nconst big = document.querySelector("#big-pic");\ndocument.querySelectorAll(".thumb").forEach((thumb) =>\n  thumb.addEventListener("click", () => { big.src = thumb.src; })\n);`}
          />
        </>
      ) : null}

      {tab === "single" ? (
        <>
          <p className="retro-meta code-studio-help">
            One document, just like the old days. Put CSS inside a{" "}
            <code>&lt;style&gt;</code> block; it is split into the CSS tab when
            you save, so the visual editor and the published page still work.
          </p>
          <CodeEditor
            ref={singleEditor}
            value={single}
            onChange={changeSingle}
            language="html"
            label="Profile HTML and CSS"
            rows={22}
            issues={singleIssues}
            meta={`${single.length.toLocaleString()} characters`}
          />
          <p className="retro-meta">
            Parsed as {singleParts.html.length.toLocaleString()} characters of
            HTML and {singleParts.css.length.toLocaleString()} of CSS.
          </p>
        </>
      ) : null}

      <div className="code-studio-actions">
        <Btn variant="primary" small onClick={onSave}>
          Save to my profile
        </Btn>
        <Btn small onClick={onOpenImporter} title="Upload HTML, CSS, JS, a ZIP project, pictures and fonts">
          Import code files
        </Btn>
        <Btn small onClick={loadSample}>
          Load full sample profile
        </Btn>
        <Btn
          small
          onClick={() => {
            if (
              window.confirm(
                "Remove all of your custom HTML and CSS? Theme colours and background stay. You can undo this in the editor.",
              )
            ) {
              onResetCode();
            }
          }}
        >
          Remove my code
        </Btn>
        <Btn small onClick={saveBackup}>
          Back up code
        </Btn>
        {backup ? (
          <Btn small onClick={restoreBackup}>
            Restore backup
          </Btn>
        ) : null}
      </div>

      <details className="code-studio-section">
        <summary>
          Insert a starter piece <span className="retro-meta">({CODE_SNIPPETS.length})</span>
        </summary>
        <div className="code-snippets">
          {CODE_SNIPPETS.map((snippet) => (
            <button
              key={snippet.id}
              type="button"
              className="code-snippet"
              onClick={() => insertSnippet(snippet)}
              title={snippet.description}
            >
              <b>{snippet.label}</b>
              <span>{snippet.description}</span>
            </button>
          ))}
        </div>
      </details>

      <details className="code-studio-section" open>
        <summary>My pictures, GIFs and fonts</summary>
        <p className="retro-meta code-studio-help">
          Uploads get a permanent https address. Insert one at the cursor, or
          copy the address and use it in any background, border or{" "}
          <code>&lt;img&gt;</code>. Animated GIFs stay animated — nothing is
          converted to a still frame.
        </p>
        <div className="code-asset-actions">
          <Btn small disabled={Boolean(uploading)} onClick={() => imageInput.current?.click()}>
            {uploading?.kind === "image"
              ? `uploading ${uploading.percent}%`
              : "Upload picture or GIF"}
          </Btn>
          <Btn small disabled={Boolean(uploading)} onClick={() => fontInput.current?.click()}>
            {uploading?.kind === "font"
              ? `uploading ${uploading.percent}%`
              : "Upload font"}
          </Btn>
          <input
            ref={imageInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onUpload(file, "image");
              event.target.value = "";
            }}
          />
          <input
            ref={fontInput}
            type="file"
            accept=".woff2,.woff,.ttf,.otf,font/woff2,font/woff,font/ttf,font/otf"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onUpload(file, "font");
              event.target.value = "";
            }}
          />
        </div>

        {mediaAssets === undefined ? (
          <p className="retro-meta">Loading your files…</p>
        ) : mediaAssets.length === 0 ? (
          <p className="retro-meta">
            Nothing uploaded yet. Add a GIF background, a stamp or a font and it
            will appear here.
          </p>
        ) : (
          <div className="code-assets">
            {mediaAssets.map((asset) => (
              <div key={asset._id} className="code-asset">
                {asset.kind === "image" ? (
                  <img src={asset.url} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="code-asset-font" aria-hidden="true">
                    Aa
                  </span>
                )}
                <div className="code-asset-name" title={asset.name}>
                  {asset.name}
                  {asset.width && asset.height ? (
                    <span className="code-asset-size">
                      {asset.width}×{asset.height}
                    </span>
                  ) : null}
                </div>
                <div className="code-asset-buttons">
                  <button
                    type="button"
                    className="code-tool"
                    onClick={() => insertAsset(asset)}
                    title={
                      asset.kind === "font"
                        ? "Add an @font-face rule at the cursor"
                        : "Insert this file at the cursor"
                    }
                  >
                    insert
                  </button>
                  <button
                    type="button"
                    className="code-tool"
                    onClick={() => void copy(asset.url, "Address")}
                  >
                    copy
                  </button>
                  <button
                    type="button"
                    className="code-tool code-tool-danger"
                    onClick={() => deleteAsset(asset)}
                  >
                    delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </details>

      <details className="code-studio-section">
        <summary>What is supported?</summary>
        <div className="code-docs">
          <p>
            <b>HTML:</b> sections, articles, figures, headings, paragraphs,
            lists, tables, links, pictures, GIFs, <code>details</code>/
            <code>summary</code> panels, audio, marquee, classes, ids,{" "}
            <code>data-*</code> and <code>aria-*</code> attributes. Scripts,
            frames, forms and event handlers are removed.
          </p>
          <p>
            <b>CSS:</b> backgrounds (layered, tiled, gradients), backgrounds on
            any box, Grid and Flexbox, relative/absolute/sticky positioning,
            <code> z-index</code>, overflow, custom properties, <code>calc()</code>,{" "}
            <code>clamp()</code>, transitions, transforms, filters, blend modes,
            <code> @keyframes</code>, <code>@media</code>, <code>@font-face</code>{" "}
            and font-provider <code>@import</code>s.
          </p>
          <p>
            <b>Interactions:</b> links, clickable pictures, hover effects and
            collapsible <code>details</code> panels work without JavaScript. The
            JavaScript tab (and any <code>.js</code> file you import) runs in an
            isolated, script-only frame, so tabs, carousels, counters and
            click-to-reveal panels work too. The frame has no access to your
            account, other profiles or the site itself, and cannot make network
            requests.
          </p>
          <p>
            <b>Boundaries:</b> every selector is scoped to your profile,
            <code> position: fixed</code> becomes absolute so nothing floats over
            the site navigation, imports are limited to font providers, and
            addresses must be https. Anything removed is listed with its line
            number under the editor.
          </p>
        </div>
        <Notice kind="info">
          Published profiles, gallery previews and this editor all compile the
          same code. Reduced-motion settings disable animations automatically,
          and GIFs stay animated.
        </Notice>
      </details>
    </div>
  );
}
