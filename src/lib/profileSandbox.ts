/**
 * The document a profile's imported code runs inside.
 *
 * HTML and CSS alone can be painted inline, but a profile with JavaScript
 * needs a place where that script is allowed to run *and* cannot reach this
 * application. That place is a `sandbox="allow-scripts"` iframe with no
 * `allow-same-origin`: the document gets an opaque origin, so it cannot read
 * the site's cookies, storage, DOM or login session. A Content-Security-Policy
 * on top of that refuses network requests, forms, frames and popups.
 *
 * The document is built here (not in JSX) so the editor preview, the published
 * profile and the checks all use exactly the same shell.
 */

export const PROFILE_FRAME_READY = "frs-profile-ready";
export const PROFILE_FRAME_HEIGHT = "frs-profile-height";
export const PROFILE_FRAME_ERROR = "frs-profile-error";

const CSP = [
  "default-src 'none'",
  "img-src https: data: blob:",
  "media-src https: data: blob:",
  "font-src https: data:",
  "style-src 'unsafe-inline' https:",
  // inline scripts are the profile's own imported code; eval is still refused
  // because 'unsafe-eval' is deliberately absent
  "script-src 'unsafe-inline'",
  "connect-src 'none'",
  "frame-src 'none'",
  "worker-src 'none'",
  "object-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join("; ");

/**
 * The little program that lives in every profile frame: it reports its height
 * so the iframe can grow with the design, forwards link clicks to the parent
 * (the sandbox itself may not navigate the top page), and turns a script error
 * into a readable note instead of a silent dead button.
 */
const FRAME_SCRIPT = String.raw`
(function () {
  var TYPE = {
    height: "frs-profile-height",
    error: "frs-profile-error",
    ready: "frs-profile-ready"
  };
  function post(message) {
    try { parent.postMessage(message, "*"); } catch (error) { /* frame removed */ }
  }
  function measure() {
    var height = Math.ceil(
      Math.max(
        document.documentElement ? document.documentElement.scrollHeight : 0,
        document.body ? document.body.getBoundingClientRect().height : 0
      )
    );
    post({ type: TYPE.height, height: height });
  }
  function watch() {
    measure();
    post({ type: TYPE.ready });
    if (typeof ResizeObserver === "function") {
      var observer = new ResizeObserver(measure);
      if (document.documentElement) observer.observe(document.documentElement);
      if (document.body) observer.observe(document.body);
    }
    if (typeof MutationObserver === "function") {
      new MutationObserver(measure).observe(document.body || document.documentElement, {
        childList: true, subtree: true, attributes: true, characterData: true
      });
    }
    window.addEventListener("load", measure);
    window.addEventListener("resize", measure);
  }
  window.addEventListener("error", function (event) {
    post({
      type: TYPE.error,
      message: event && event.message ? String(event.message) : "The profile script failed."
    });
  });
  window.addEventListener("unhandledrejection", function (event) {
    var reason = event && event.reason;
    post({
      type: TYPE.error,
      message: reason && reason.message ? String(reason.message) : "A profile script promise failed."
    });
  });
  // Links open in a new tab (the sandbox cannot navigate the site around the
  // profile). Adding rel here also makes sure an opened page never gets a
  // handle back into the profile through window.opener.
  document.addEventListener("click", function (event) {
    var node = event.target;
    while (node && node.nodeType !== 1) node = node.parentNode;
    var link = node && node.closest ? node.closest("a[href]") : null;
    if (!link) return;
    var href = link.getAttribute("href") || "";
    if (!/^https?:/i.test(href)) return;
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer nofollow");
  });
  document.addEventListener("DOMContentLoaded", watch);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", watch);
  } else {
    watch();
  }
})();
`;

function escapeCss(css: string): string {
  // a literal </style> inside a CSS string would end the element early
  return css.replace(/<\/style/gi, "<\\/style");
}

function escapeScript(js: string): string {
  return js.replace(/<\/script/gi, "<\\/script");
}

export type SandboxDocumentInput = {
  html: string;
  css: string;
  js?: string;
  title?: string;
};

/** Builds the complete srcdoc for a profile's isolated rendering frame. */
export function profileSandboxDocument(input: SandboxDocumentInput): string {
  const title = (input.title ?? "Profile").replace(/[<>&"]/g, "");
  const js = escapeScript(input.js ?? "");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${title}</title>
<style>
html, body { margin: 0; padding: 0; background: transparent; }
body {
  font: 13px/1.45 Verdana, Geneva, sans-serif;
  color: #1b1b1b;
  overflow-wrap: anywhere;
  -webkit-text-size-adjust: 100%;
}
img { max-width: 100%; }
.ms-profile { position: relative; min-height: 1px; }
</style>
<style>${escapeCss(input.css)}</style>
<style>
@media (prefers-reduced-motion: reduce) {
  .ms-profile *, .ms-profile *::before, .ms-profile *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
</style>
</head>
<body>
<div class="ms-profile">${input.html}</div>
<script>${escapeScript(FRAME_SCRIPT)}</script>
${js.trim() ? `<script>${js}</script>` : ""}
</body>
</html>`;
}

/** The frame is never taller than this, whatever a script tries to render. */
export const MAX_PROFILE_FRAME_HEIGHT = 4000;
