/**
 * Temporary check: does the editor preview actually paint an uploaded banner?
 * Renders the real ProfileBoard with the real buildThemeCss output, exactly as
 * Editor.tsx does after setBannerFromStorage returns the saved URL.
 */
import { JSDOM } from "jsdom";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { ProfileBoard, type BoardProfile } from "@/components/ProfileBoard";
import { buildThemeCss, defaultSettings } from "@/convex/lib/themeCore";

const BANNER_URL = "https://formal-stork-307.convex.cloud/api/storage/kg2banner123";
const profile: BoardProfile = {
  displayName: "Matthew Isley",
  handle: "matthewisley16",
  headline: "hello",
  avatarUrl: "",
  bio: "",
  songTitle: "",
  songArtist: "",
  profileViews: 1,
  createdAt: 1,
  lastActiveAt: 1,
  scene: "scene",
};

function settingsWithBanner(url: string, height = 120) {
  const settings = defaultSettings();
  settings.banner = { ...settings.banner, imageUrl: url, height, title: "my banner" };
  return settings;
}

function renderCssWithBanner(url: string, height = 120) {
  const settings = settingsWithBanner(url, height);
  const css = buildThemeCss(settings, settings.advancedCss);
  const html = renderToString(
    <MemoryRouter>
      <ProfileBoard profile={profile} settings={settings} css={css} tracks={[]} top8={[]} />
    </MemoryRouter>,
  );
  return { css, html };
}

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

// 1. After a successful upload the preview CSS carries the real uploaded URL.
const withBanner = renderCssWithBanner(BANNER_URL);
check(
  "preview CSS has banner background-image with the uploaded URL",
  new RegExp(`\\.ms-banner\\s*\\{[^}]*background-image:\\s*url\\(["']?${BANNER_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(
    withBanner.css,
  ),
  withBanner.css.match(/\.ms-banner[^}]*\}/)?.[0]?.slice(0, 140),
);
check(
  "preview CSS crops with background-size: cover (no stretching)",
  /\.ms-banner\s*\{[^}]*background-size:\s*cover/.test(withBanner.css),
);
check(
  "preview renders the banner strip element",
  /class="ms-banner/.test(withBanner.html),
);
check(
  "banner is inside the .ms-profile root (same scope as the CSS selectors)",
  /class="ms-profile"[\s\S]*class="ms-banner/.test(withBanner.html),
);

// 2. Height control still applies (banner is not a zero-height strip).
const tall = renderCssWithBanner(BANNER_URL, 240);
check("banner height comes from settings", /\.ms-banner\s*\{[^}]*height:\s*240px/.test(tall.css));

// 3. Removing the banner clears the preview image.
const removed = renderCssWithBanner("");
check(
  "removing the banner clears the preview background-image",
  !/\.ms-banner\s*\{[^}]*background-image/.test(removed.css),
  removed.css.match(/\.ms-banner[^}]*\}/)?.[0]?.slice(0, 110),
);

// 4. jsdom cascade: the rendered <style> really applies to the strip.
const dom = new JSDOM(`<!doctype html><html><body>${withBanner.html}</body></html>`);
const strip = dom.window.document.querySelector(".ms-banner") as HTMLElement | null;
check("jsdom finds the banner element", Boolean(strip));
if (strip) {
  const bg = dom.window.getComputedStyle(strip).backgroundImage;
  check(
    "computed background-image resolves to the uploaded file",
    bg.includes(BANNER_URL),
    bg || "(jsdom did not resolve the cascade)",
  );
}

console.log(failures === 0 ? "banner preview: all pass" : `banner preview: ${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
