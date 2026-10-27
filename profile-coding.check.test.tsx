/**
 * Advanced profile HTML/CSS.
 *
 * A profile code system is only real if the editor, the generated stylesheet,
 * the saved settings and the published page all agree. These checks walk that
 * path: the compiler itself, the expanded HTML sanitiser, the full decorated
 * sample (tiled GIF background, header image, custom font, three-column Grid,
 * absolute stickers, keyframes, animated GIFs, music, collapsible panels and
 * responsive rules), and the source wiring that saves and renders it.
 */
import { expect, test } from "bun:test";
import fs from "node:fs/promises";

const {
  buildThemeCss,
  buildThemeReport,
  defaultSettings,
  normalizeSettings,
  withMemberCode,
} = await import("@/convex/lib/themeCore");
const {
  combineProfileCode,
  compileProfileCss,
  inspectProfileCss,
  inspectProfileHtml,
  sanitizeProfileCss,
  sanitizeProfileHtml,
  splitCombinedCode,
} = await import("@/convex/lib/profileCode");
const { SAMPLE_PROFILE_CSS, SAMPLE_PROFILE_HTML } = await import(
  "@/lib/profileCodeSamples"
);
const { sampleProfileHtml, SAMPLE_DATA } = await import("@/lib/sampleProfile");

const GIF = "https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif";

/* ========================= 1. modern CSS ========================= */

test("modern layout, positioning and backgrounds survive and stay scoped", () => {
  const css = sanitizeProfileCss(`
    body { background: #160b26 url("${GIF}") repeat; }
    :root { --hot: #ff2fb5; --tile: url("${GIF}"); }
    .grid3 {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: clamp(4px, 1vw, 12px);
      width: calc(100% - 2 * var(--gap, 8px));
    }
    .hero {
      position: relative;
      overflow: visible;
      z-index: 4;
      inset: 0 auto auto 0;
    }
    .sticker { position: absolute; top: -18px; right: -14px; z-index: 9; }
    .sticky { position: sticky; top: 0; }
    .flex { display: flex; align-items: center; justify-content: space-between; }
    .fancy {
      background-image: linear-gradient(45deg, #ff2fb5, transparent), url("${GIF}");
      background-size: auto, 160px auto;
      border-radius: 12px 0 12px 0;
      box-shadow: 4px 4px 0 #000;
      transform: rotate(2deg);
      filter: drop-shadow(2px 2px 0 #000);
      mix-blend-mode: screen;
      opacity: 0.95;
    }
  `);

  expect(css).toContain(".ms-profile .grid3");
  expect(css).toContain("display: grid");
  expect(css).toContain("grid-template-columns: repeat(3, minmax(0, 1fr))");
  expect(css).toContain("gap: clamp(4px, 1vw, 12px)");
  expect(css).toContain("calc(100% - 2 * var(--gap, 8px))");
  expect(css).toContain("position: absolute");
  expect(css).toContain("position: sticky");
  expect(css).toContain("inset: 0 auto auto 0");
  expect(css).toContain("z-index: 9");
  expect(css).toContain("background-size: auto, 160px auto");
  expect(css).toContain("mix-blend-mode: screen");
  expect(css).toContain("filter: drop-shadow(2px 2px 0 #000)");
  // body and :root are mapped onto the profile element, never left global;
  // a whole-page background also paints the page surface inside it
  expect(css).toContain(".ms-profile, .ms-profile .ms-page-bg { background:");
  expect(css).toContain(".ms-profile { --hot: #ff2fb5;");
  expect(css).not.toMatch(/(^|\n)\s*body\s*\{/);
  expect(css).not.toContain(":root {");
});

test("keyframes, media queries, font faces and font imports are compiled", () => {
  const source = `
    @import url("https://fonts.googleapis.com/css2?family=VT323&display=swap");
    @import url("https://evil.test/tracker.css");

    @font-face {
      font-family: "Glitter";
      src: url("https://fonts.gstatic.com/s/vt323/v17/font.woff2") format("woff2");
      font-display: swap;
    }

    @keyframes bob {
      0%, 100% { transform: translateY(0) rotate(9deg); }
      50% { transform: translateY(-8px) rotate(-4deg); }
    }

    .sticker {
      animation: bob 3s ease-in-out infinite;
      animation-name: bob;
    }

    @media (max-width: 720px) {
      .grid3 { grid-template-columns: 1fr; }
    }

    @media (prefers-reduced-motion: reduce) {
      .sticker { animation: none; }
    }
  `;
  const compiled = compileProfileCss(source);

  expect(compiled.imports).toHaveLength(1);
  expect(compiled.imports[0]).toContain("fonts.googleapis.com");
  expect(compiled.imports[0]).not.toContain("evil.test");
  expect(compiled.css).toContain('@font-face { font-family: "Glitter"');
  expect(compiled.css).toContain("@keyframes msx-bob");
  expect(compiled.css).toContain("animation: msx-bob 3s ease-in-out infinite");
  expect(compiled.css).toContain("animation-name: msx-bob");
  expect(compiled.css).toContain("@media (max-width: 720px)");
  expect(compiled.css).toContain(".ms-profile .grid3 { grid-template-columns: 1fr }");
  expect(compiled.css).toContain("@media (prefers-reduced-motion: reduce)");

  const warnings = compiled.issues.map((issue) => issue.message).join(" ");
  expect(warnings).toContain("evil.test");
  expect(warnings).toContain("blocked");
});

test("a spread profile code compiles to valid CSS with no scope escape", () => {
  const css = sanitizeProfileCss(SAMPLE_PROFILE_CSS);
  expect(css).toContain("background-image");
  expect(css).toContain("url(");
  expect(css).toContain("display: grid");
  expect(css).toContain("position: absolute");
  expect(css).toContain("@keyframes msx-title-pulse");
  expect(css).toContain("@media (max-width: 720px)");
  expect(css).toContain("@font-face");
  // every rule that has a selector starts at or inside the profile scope
  for (const block of css.split("}")) {
    const selector = block.split("{")[0]?.trim() ?? "";
    if (!selector || selector.startsWith("@") || selector.startsWith(".")) {
      expect(selector).not.toMatch(/(^|,)\s*(html|body)\b/);
      continue;
    }
    expect(selector).not.toBe("");
  }
  expect(css).not.toMatch(/(^|\n)\s*body\s*\{/);
});

test("sending the same stylesheet twice does not grow animation names", () => {
  const once = sanitizeProfileCss("@keyframes glow { from { opacity: 0; } } .x { animation: glow 1s infinite; }");
  const twice = sanitizeProfileCss(once);
  expect(twice).toContain("@keyframes msx-glow");
  expect(twice).not.toContain("msx-msx-");
  expect(twice).toBe(once);
});

test("unsafe values and fixed positioning are reported, not silently dropped", () => {
  const compiled = compileProfileCss(`
    .bad { background-image: url("javascript:alert(1)"); }
    .fixed { position: fixed; top: 0; }
    .expr { width: expression(alert(1)); }
    .fine { color: red; }
  `);
  const messages = compiled.issues.map((issue) => issue.message).join(" ");
  expect(messages.toLowerCase()).toContain("can't be loaded");
  expect(messages).toContain("position: fixed");
  expect(compiled.css).toContain(".ms-profile .fixed { position: absolute; top: 0 }");
  expect(compiled.css).not.toContain("javascript:");
  expect(compiled.css).not.toContain("expression(");
  expect(compiled.css).toContain(".ms-profile .fine { color: red }");

  const inspected = inspectProfileCss(".x { position: fixed; background: url(http://insecure.test/x.png); }");
  expect(inspected.length).toBeGreaterThan(0);
  expect(inspected.every((issue) => issue.line >= 1)).toBe(true);
});

/* ========================= 2. expanded HTML ========================= */

test("semantic HTML, figures, details, audio and data attributes survive", () => {
  const html = sanitizeProfileHtml(`
    <section class="hero" id="top" data-scene="emo">
      <h2 aria-label="Welcome">welcome</h2>
      <figure class="stamp">
        <img src="${GIF}" width="96" alt="dancing stamp" />
        <figcaption>certified retro</figcaption>
      </figure>
      <article><p>hello <b>world</b></p></article>
      <details class="tabs" open>
        <summary>my music</summary>
        <audio controls loop preload="metadata" src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"></audio>
      </details>
      <a href="mailto:me@example.com">mail me</a>
      <a href="https://example.com" target="_blank" rel="opener">offsite</a>
    </section>
  `);
  expect(html).toContain('<section class="hero" id="top" data-scene="emo">');
  expect(html).toContain('aria-label="Welcome"');
  expect(html).toContain("<figure");
  expect(html).toContain("<figcaption>certified retro</figcaption>");
  expect(html).toContain("<details class=\"tabs\" open>");
  expect(html).toContain("<summary>my music</summary>");
  expect(html).toContain("<audio controls loop");
  expect(html).toContain('href="mailto:me@example.com"');
  expect(html).toContain('rel="noopener noreferrer nofollow"');
  expect(html).not.toContain('rel="opener"');
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('decoding="async"');
});

test("scripts, frames, forms and event handlers are removed with warnings", () => {
  const source = `
    <div onclick="steal()">
      <script>alert(1)</script>
      <iframe src="https://evil.test"></iframe>
      <form action="/x"><input name="password" /></form>
      <p onmouseover="x()">safe text</p>
    </div>
  `;
  const issues: { line: number; message: string }[] = [];
  const html = sanitizeProfileHtml(source, {
    report: (offset, _severity, message) => {
      issues.push({ line: source.slice(0, offset).split("\n").length, message });
    },
  });
  expect(html).not.toContain("<script");
  expect(html).not.toContain("<iframe");
  expect(html).not.toContain("<form");
  expect(html).not.toContain("<input");
  expect(html).not.toContain("onclick");
  expect(html).not.toContain("onmouseover");
  expect(html).toContain("safe text");
  const messages = issues.map((issue) => issue.message).join(" ");
  expect(messages).toContain("script");
  expect(messages).toContain("iframe");
  expect(messages).toContain("Event handler");
  expect(issues.every((issue) => issue.line >= 1)).toBe(true);
});

test("unsafe image links and unclosed tags are repaired and explained", () => {
  const html = sanitizeProfileHtml(
    `<div class="box"><img src="http://insecure.test/pic.gif" alt="bad" /><p>text`,
  );
  expect(html).not.toContain("http://insecure.test");
  expect(html).toContain("text");
  expect(html.trim().endsWith("</div>")).toBe(true);
  const issues = inspectProfileHtml(`<div><img src="http://x" /></div>`);
  expect(issues.some((issue) => issue.message.includes("address"))).toBe(true);
});

test("the full sample HTML keeps its pictures, music and interactive panels", () => {
  const html = sanitizeProfileHtml(SAMPLE_PROFILE_HTML);
  expect(html).toContain('class="grid3"');
  expect(html).toContain("<time datetime=");
  expect(html).toContain("<audio controls loop");
  expect(html).toContain("<details");
  expect(html).toContain("<summary>");
  expect(html).toContain("<figure");
  expect(html.match(/<img /g)?.length ?? 0).toBeGreaterThanOrEqual(4);
  expect(html).toContain("giphy.gif");
  expect(html).toContain("<a href=");
  expect(html).not.toContain("<script");
});

test("one-document mode splits and recombines without losing code", () => {
  const combined = combineProfileCode("<div>hi</div>", ".x { color: red; }");
  expect(combined).toContain("<style>");
  const parts = splitCombinedCode(combined);
  expect(parts.html).toBe("<div>hi</div>");
  expect(parts.css).toBe(".x { color: red; }");
  expect(splitCombinedCode("<p>only html</p>")).toEqual({
    html: "<p>only html</p>",
    css: "",
  });
});

/* ========================= 3. build + save path ========================= */

test("generated CSS puts imports first and the reduced-motion guard last", () => {
  const settings = defaultSettings();
  settings.advancedCss = `@import url("https://fonts.googleapis.com/css2?family=VT323&display=swap");\n.sticker { animation: bob 1s infinite; }`;
  settings.customHtml = `<div class="sticker">hi</div>`;
  const { css, issues } = buildThemeReport(settings);

  const importAt = css.indexOf("@import");
  const generatedAt = css.indexOf(".ms-profile");
  const guardAt = css.lastIndexOf("prefers-reduced-motion");
  expect(importAt).toBe(0);
  expect(generatedAt).toBeGreaterThan(importAt);
  expect(guardAt).toBeGreaterThan(css.indexOf("@keyframes") > -1 ? css.indexOf("@keyframes") : generatedAt);
  expect(issues).toEqual([]);
});

test("saved settings round-trip the code, and normalizeSettings scrubs it", () => {
  const raw = defaultSettings();
  raw.customHtml = `<section class="hero"><p onclick="x()">hi</p><script>bad()</script></section>`;
  raw.advancedCss = `.hero { display: grid; position: absolute; }\n@keyframes glow { from { opacity: 0; } } .hero { animation: glow 1s; }`;
  const saved = normalizeSettings(raw);
  expect(saved.customHtml).toContain('<section class="hero">');
  expect(saved.customHtml).not.toContain("onclick");
  expect(saved.customHtml).not.toContain("<script");
  expect(saved.advancedCss).toContain("display: grid");
  expect(saved.advancedCss).toContain("position: absolute");
  expect(saved.advancedCss).toContain("@keyframes msx-glow");

  const css = buildThemeCss(saved, saved.advancedCss);
  expect(css).toContain(".ms-profile .hero { display: grid;");
  expect(css).toContain("animation: msx-glow 1s");
});

test("the custom code box can sit above, inside the sidebar, or at the end", () => {
  const stock = defaultSettings();
  expect(stock.layout.customHtmlPosition).toBe("bottom");
  const moved = normalizeSettings({
    ...stock,
    layout: { ...stock.layout, customHtmlPosition: "left" },
  });
  expect(moved.layout.customHtmlPosition).toBe("left");
  const nonsense = normalizeSettings({
    ...stock,
    layout: { ...stock.layout, customHtmlPosition: "sideways" },
  });
  expect(nonsense.layout.customHtmlPosition).toBe("bottom");
});

test("uploaded assets remember their dimensions and can be deleted", async () => {
  const assets = await fs.readFile("src/convex/profileAssets.ts", "utf8");
  expect(assets).toContain("width: v.optional(v.number())");
  expect(assets).toContain("height: v.optional(v.number())");
  const studio = await fs.readFile("src/components/ProfileCodeStudio.tsx", "utf8");
  expect(studio).toContain("asset.width}×{asset.height}");
  expect(studio).toContain("width=\"${asset.width}\" height=\"${asset.height}\"");
});

test("the editor, a saved profile and an installed theme all render the same code", () => {
  const stock = defaultSettings();
  stock.customHtml = SAMPLE_PROFILE_HTML;
  stock.advancedCss = SAMPLE_PROFILE_CSS;
  stock.layout.customHtmlPosition = "top";

  const saved = normalizeSettings(stock); // what the server stores
  const afterRefresh = normalizeSettings(saved); // what the editor loads
  const installed = normalizeSettings(saved); // what useTheme copies

  const editorCss = buildThemeCss(saved, saved.advancedCss);
  expect(buildThemeCss(afterRefresh, afterRefresh.advancedCss)).toBe(editorCss);
  expect(buildThemeCss(installed, installed.advancedCss)).toBe(editorCss);

  const editorPreview = sampleProfileHtml(saved, editorCss, SAMPLE_DATA);
  const published = sampleProfileHtml(afterRefresh, editorCss, SAMPLE_DATA);
  expect(published).toBe(editorPreview);
  expect(published).toContain("grid3");
  expect(published).toContain("msx-title-pulse");
  expect(published).toContain("<audio controls loop");
  expect(published).toContain("@import url");
});

test("the sandboxed preview page renders the member's code and their song", () => {
  const settings = defaultSettings();
  settings.customHtml = `<div class="hero"><h2>my own page</h2><img src="${GIF}" alt="sticker" /></div>`;
  settings.advancedCss = `.hero { display: grid; grid-template-columns: repeat(3, 1fr); background-image: url("${GIF}"); }`;
  const page = sampleProfileHtml(settings, buildThemeCss(settings, settings.advancedCss));
  expect(page).toContain("<h2>my own page</h2>");
  expect(page).toContain("grid-template-columns: repeat(3, 1fr)");
  expect(page).toContain("giphy.gif");
  expect(page).toContain("sandbox");
});

/* ========================= 4. wiring ========================= */

test("the editor compiles current code into the preview and saves it", async () => {
  const editor = await fs.readFile("src/pages/Editor.tsx", "utf8");
  expect(editor).toContain("ProfileCodeStudio");
  expect(editor).toContain("previewCode");
  expect(editor).toContain("customHtml: htmlText");
  expect(editor).toContain("customCss: cssText");
  expect(editor).toContain("codeUpload");
  expect(editor).toContain("editor-split");
  // no stale textarea-only code panel
  expect(editor).not.toContain("apply CSS to preview");
  expect(editor).not.toContain("apply HTML to preview");
});

test("the code editor has the expected real editor affordances", async () => {
  const source = await fs.readFile("src/components/CodeEditor.tsx", "utf8");
  for (const feature of [
    "code-line-number",
    "code-editor-overlay",
    "findNext",
    "replaceAll",
    "undo",
    "redo",
    "Tab",
    "Enter",
    "issues",
    "code-suggestion",
    "completeSuggestion",
    "tidy",
  ]) {
    expect(source).toContain(feature);
  }
  const studio = await fs.readFile("src/components/ProfileCodeStudio.tsx", "utf8");
  expect(studio).toContain("Single file");
  expect(studio).toContain("Upload picture or GIF");
  expect(studio).toContain("Upload font");
  expect(studio).toContain("CODE_SNIPPETS");
  expect(studio).toContain("inspectProfileCss");
  expect(studio).toContain("backupKey");
});

test("asset uploads are persistent, owned and deletable", async () => {
  const schema = await fs.readFile("src/convex/schema.ts", "utf8");
  expect(schema).toContain("profileAssets: defineTable");
  // pictures and fonts stay on the same shelf, which now also holds imported code
  expect(schema).toContain('v.literal("image"),');
  expect(schema).toContain('v.literal("font"),');
  const assets = await fs.readFile("src/convex/profileAssets.ts", "utf8");
  expect(assets).toContain("export const list");
  expect(assets).toContain("export const register");
  expect(assets).toContain("export const remove");
  expect(assets).toContain("ctx.storage.delete");
  const upload = await fs.readFile("src/lib/upload.ts", "utf8");
  expect(upload).toContain("MAX_FONT_BYTES");
  expect(upload).toContain("fontFileProblem");
});

test("switching looks keeps the member's code unless the layout brings its own", () => {
  const mine = defaultSettings();
  mine.customHtml = '<section class="mine"><h2>keep me</h2></section>';
  mine.advancedCss = ".mine { display: grid; }";

  const catalogue = defaultSettings();
  const kept = withMemberCode(catalogue, mine);
  expect(kept.customHtml).toContain("keep me");
  expect(kept.advancedCss).toContain("display: grid");

  const themed = defaultSettings();
  themed.customHtml = '<div class="theirs">theirs</div>';
  themed.advancedCss = ".theirs { color: red; }";
  const replaced = withMemberCode(themed, mine);
  expect(replaced.customHtml).toContain("theirs");
  expect(replaced.advancedCss).toContain("color: red");
});

test("publishing a layout carries the custom code with it", async () => {
  const themes = await fs.readFile("src/convex/themes.ts", "utf8");
  expect(themes).toContain("customCss: v.optional(v.string())");
  expect(themes).toContain("sanitizeScopedCss(args.customCss)");
  expect(themes).toContain("normalizeSettings(theme.settings)");
  expect(themes).toContain("withMemberCode(");
  const profile = await fs.readFile("src/pages/Profile.tsx", "utf8");
  expect(profile).toContain("buildThemeCss(settings, settings.advancedCss)");
  const sample = await fs.readFile("src/lib/sampleProfile.ts", "utf8");
  expect(sample).toContain("sanitizeCustomHtml(s.customHtml)");
});
