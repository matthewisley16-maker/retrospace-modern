/**
 * Starter code for the profile editor.
 *
 * The full sample is a working, decorated SpaceHey/MySpace-style page that
 * exercises every part of the renderer: tiled GIF background, header picture,
 * imported and uploaded fonts, a three-column Grid, absolute stickers,
 * keyframe animations, stamped pictures, a real audio section, clickable
 * pictures, collapsible panels and responsive rules.
 *
 * Every URL is https, so the same code survives saving, publishing and being
 * installed by another member. Swap the sample GIFs for your own uploads from
 * the asset shelf — the CSS and markup stay exactly the same.
 */

export type CodeSnippet = {
  id: string;
  label: string;
  description: string;
  html?: string;
  css?: string;
  /** optional script; inserted into the JavaScript tab */
  js?: string;
};

const GIF_ONE = "https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif";
const GIF_TWO = "https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif";
const SAMPLE_SONG = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

export const SAMPLE_PROFILE_CSS = `/* ---------- fonts ---------- */
@import url("https://fonts.googleapis.com/css2?family=VT323&family=Pacifico&display=swap");

@font-face {
  font-family: "Glitter";
  src: url("https://fonts.gstatic.com/s/vt323/v17/pxiKyp0ihIEF2isfFJU.woff2") format("woff2");
  font-display: swap;
}

:root {
  --hot: #ff2fb5;
  --acid: #b6ff3b;
  --ink: #160b26;
  --panel: rgba(28, 12, 48, 0.82);
  --stripe: repeating-linear-gradient(
    45deg,
    rgba(255, 47, 181, 0.18) 0 6px,
    transparent 6px 12px
  );
}

/* ---------- the whole page: tiled GIF + dark wash ---------- */
html,
body {
  background-color: var(--ink);
  background-image: var(--stripe),
    url("${GIF_TWO}");
  background-size: auto, 160px auto;
  background-repeat: repeat, repeat;
  color: #ffe9ff;
  font-family: "VT323", "Courier New", monospace;
  font-size: 15px;
}

/* ---------- header ---------- */
.ms-banner {
  background-image: linear-gradient(90deg, rgba(22, 11, 38, 0.25), rgba(22, 11, 38, 0.8)),
    url("https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1200&q=60");
  background-size: cover;
  background-position: center 35%;
  border-bottom: 3px double var(--hot);
}

.ms-banner-title {
  font-family: "Pacifico", "Glitter", cursive;
  color: #fff;
  text-shadow: 0 0 6px var(--hot), 2px 2px 0 #000;
  letter-spacing: 2px;
  animation: title-pulse 2.4s ease-in-out infinite alternate;
}

/* ---------- my own layout ---------- */
.hero {
  position: relative;
  margin: 10px 0;
  padding: 10px;
  border: 2px solid var(--hot);
  background: var(--panel);
  box-shadow: 0 0 0 2px #000, 0 0 22px rgba(255, 47, 181, 0.45);
  overflow: visible;
}

.hero h2 {
  margin: 0 0 6px;
  font-family: "Pacifico", cursive;
  color: var(--acid);
  text-shadow: 0 0 8px var(--hot);
}

.grid3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  align-items: start;
}

.panel {
  border: 2px ridge var(--hot);
  background: rgba(0, 0, 0, 0.35);
  padding: 6px;
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.6);
}

.panel:nth-child(2) {
  border-style: dotted;
  border-color: var(--acid);
}

.panel:nth-child(3) {
  border-radius: 12px 0 12px 0;
  border-color: #66e0ff;
}

/* ---------- stickers and stamps ---------- */
.sticker {
  position: absolute;
  top: -18px;
  right: -14px;
  width: 74px;
  z-index: 9;
  transform: rotate(9deg);
  animation: bob 3s ease-in-out infinite;
  filter: drop-shadow(2px 3px 0 #000);
}

.stamp {
  display: inline-block;
  margin: 4px;
  padding: 4px;
  background: #fff;
  border: 1px solid #000;
  transform: rotate(-2deg);
  box-shadow: 3px 3px 0 #000;
}

.stamp img {
  display: block;
  width: 96px;
  height: auto;
  image-rendering: pixelated;
}

.blinkies {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  margin-top: 6px;
}

.blinkies img {
  height: 20px;
  width: auto;
}

/* ---------- tabs that need no JavaScript ---------- */
details.tabs {
  margin-top: 8px;
  border: 2px solid var(--acid);
  background: rgba(0, 0, 0, 0.4);
}

details.tabs summary,
details.guestbook summary {
  cursor: pointer;
  padding: 3px 6px;
  background: var(--hot);
  color: #fff;
  font-weight: bold;
  letter-spacing: 1px;
}

details.tabs[open] summary {
  background: var(--acid);
  color: #111;
}

.tab-body {
  padding: 8px;
}

/* ---------- music ---------- */
.tune {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  padding: 6px;
  border: 1px dashed var(--hot);
  background: rgba(255, 47, 181, 0.08);
}

.tune audio {
  width: min(100%, 320px);
}

.tune .note {
  animation: glow 1.6s ease-in-out infinite alternate;
  color: var(--acid);
}

/* ---------- hover effects ---------- */
a:hover img,
.stamp:hover {
  transform: rotate(2deg) scale(1.06);
  transition: transform 180ms ease;

}

/* ---------- animations ---------- */
@keyframes title-pulse {
  from {
    letter-spacing: 2px;
    filter: drop-shadow(0 0 2px var(--hot));
  }
  to {
    letter-spacing: 5px;
    filter: drop-shadow(0 0 12px var(--hot));
  }
}

@keyframes bob {
  0%,
  100% {
    transform: translateY(0) rotate(9deg);
  }
  50% {
    transform: translateY(-8px) rotate(-4deg);
  }
}

@keyframes glow {
  from {
    text-shadow: 0 0 2px var(--acid);
  }
  to {
    text-shadow: 0 0 10px var(--acid), 0 0 22px var(--hot);
  }
}

/* ---------- responsive ---------- */
@media (max-width: 720px) {
  .grid3 {
    grid-template-columns: 1fr;
  }
  .sticker {
    width: 52px;
    top: -10px;
    right: -6px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sticker,
  .ms-banner-title,
  .tune .note {
    animation: none !important;
  }
}`;

export const SAMPLE_PROFILE_HTML = `<section class="hero">
  <img class="sticker" src="${GIF_ONE}" alt="dancing sticker" />
  <h2>✦ welcome 2 my little corner of the web ✦</h2>

  <div class="grid3">
    <article class="panel">
      <h3>about me</h3>
      <p>i like <b>glitter</b>, late-night radio and making my page look
      like a sticker album. add me to your top 8 and i'll add you back.</p>
      <p><small>last updated <time datetime="2026-10-27">today</time></small></p>
    </article>

    <article class="panel">
      <h3>currently obsessed</h3>
      <ul>
        <li>the mixtape below</li>
        <li>tiled GIF backgrounds</li>
        <li>3-column grids</li>
      </ul>
      <div class="blinkies">
        <img src="${GIF_TWO}" alt="blinkie" />
        <img src="${GIF_ONE}" alt="blinkie" />
      </div>
    </article>

    <article class="panel">
      <h3>stamps</h3>
      <figure class="stamp">
        <img src="${GIF_ONE}" alt="dancing stamp" />
        <figcaption>certified retro</figcaption>
      </figure>
      <figure class="stamp">
        <img src="${GIF_TWO}" alt="sparkle stamp" />
        <figcaption>net friend 4 ever</figcaption>
      </figure>
    </article>
  </div>

  <details class="tabs" open>
    <summary>♫ listen with me</summary>
    <div class="tab-body tune">
      <span class="note">♪</span>
      <audio controls loop preload="metadata" src="${SAMPLE_SONG}">
        Your browser cannot play this audio.
      </audio>
      <span>press play — headphones recommended</span>
    </div>
  </details>

  <details class="tabs">
    <summary>★ guestbook</summary>
    <div class="tab-body">
      <p>leave me a message and i'll sign yours. <a href="https://example.com/guestbook" target="_blank" rel="noopener noreferrer">old guestbook archive</a></p>
    </div>
  </details>

  <details class="guestbook tabs">
    <summary>credits</summary>
    <div class="tab-body">
      <p>The sample GIFs come from Giphy and the song is a SoundHelix demo.
      Replace them with your own uploads from the asset shelf.</p>
    </div>
  </details>

  <p><a href="https://example.com" target="_blank"><img src="${GIF_TWO}" width="88" alt="clickable decoration" /></a></p>
</section>`;

/**
 * Small insertable pieces. They are inserted at the cursor, never in place of
 * what the member has already written.
 */
export const CODE_SNIPPETS: CodeSnippet[] = [
  {
    id: "panel",
    label: "Profile box",
    description: "A bordered box with a heading and body.",
    html: `<div class="panel">\n  <h3>my box</h3>\n  <p>write anything here.</p>\n</div>`,
    css: `.panel {\n  border: 2px ridge #ff2fb5;\n  background: rgba(0, 0, 0, 0.35);\n  padding: 6px;\n  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.6);\n}`,
  },
  {
    id: "grid",
    label: "Three-column grid",
    description: "CSS Grid columns that turn into one column on phones.",
    html: `<div class="grid3">\n  <article class="panel">one</article>\n  <article class="panel">two</article>\n  <article class="panel">three</article>\n</div>`,
    css: `.grid3 {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 8px;\n}\n\n@media (max-width: 720px) {\n  .grid3 { grid-template-columns: 1fr; }\n}`,
  },
  {
    id: "sticker",
    label: "Absolute sticker",
    description: "A GIF pinned to the corner of a relatively positioned box.",
    html: `<div class="hero">\n  <img class="sticker" src="${GIF_ONE}" alt="sticker" />\n  <p>my box with a sticker on the corner</p>\n</div>`,
    css: `.hero {\n  position: relative;\n  padding: 10px;\n  border: 2px solid #ff2fb5;\n  background: rgba(22, 11, 38, 0.75);\n}\n\n.sticker {\n  position: absolute;\n  top: -18px;\n  right: -14px;\n  width: 74px;\n  z-index: 9;\n  transform: rotate(9deg);\n}`,
  },
  {
    id: "tabs",
    label: "Collapsible panels",
    description: "Tabs that work without JavaScript, using details/summary.",
    html: `<details class="tabs" open>\n  <summary>★ about me</summary>\n  <div class="tab-body">\n    <p>Hello! This panel opens and closes without any script.</p>\n  </div>\n</details>\n\n<details class="tabs">\n  <summary>♫ my music</summary>\n  <div class="tab-body">\n    <audio controls preload="metadata" src="${SAMPLE_SONG}"></audio>\n  </div>\n</details>`,
    css: `details.tabs {\n  margin-top: 8px;\n  border: 2px solid #b6ff3b;\n  background: rgba(0, 0, 0, 0.4);\n}\n\ndetails.tabs summary {\n  cursor: pointer;\n  padding: 3px 6px;\n  background: #ff2fb5;\n  color: #fff;\n  font-weight: bold;\n}\n\n.tab-body { padding: 8px; }`,
  },
  {
    id: "music",
    label: "Music section",
    description: "A real player with a looping https song and a glowing note.",
    html: `<div class="tune">\n  <span class="note">♪</span>\n  <audio controls loop preload="metadata" src="${SAMPLE_SONG}"></audio>\n  <span>now playing</span>\n</div>`,
    css: `.tune {\n  display: flex;\n  gap: 10px;\n  align-items: center;\n  flex-wrap: wrap;\n  padding: 6px;\n  border: 1px dashed #ff2fb5;\n}\n\n.tune .note {\n  color: #b6ff3b;\n  animation: glow 1.6s ease-in-out infinite alternate;\n}\n\n@keyframes glow {\n  from { text-shadow: 0 0 2px #b6ff3b; }\n  to { text-shadow: 0 0 12px #ff2fb5; }\n}`,
  },
  {
    id: "gif-background",
    label: "Tiled GIF background",
    description: "A repeating animated background for the whole profile.",
    css: `.ms-profile .ms-page-bg {\n  background-image: url("${GIF_TWO}");\n  background-size: 160px auto;\n  background-repeat: repeat;\n}`,
  },
  {
    id: "font",
    label: "Custom font",
    description: "Load a Google font and use it in your headings.",
    css: `@import url("https://fonts.googleapis.com/css2?family=Pacifico&display=swap");\n\n.ms-heading,\n.ms-banner-title {\n  font-family: "Pacifico", cursive;\n}`,
  },
  {
    id: "animated-border",
    label: "Animated border",
    description: "A pulsing glow around every profile box.",
    css: `@keyframes border-pulse {\n  from { box-shadow: 0 0 2px #ff2fb5, inset 0 0 2px #ff2fb5; }\n  to { box-shadow: 0 0 16px #ff2fb5, inset 0 0 8px #ff2fb5; }\n}\n\n.ms-box {\n  border: 2px solid #ff2fb5;\n  animation: border-pulse 1.8s ease-in-out infinite alternate;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .ms-box { animation: none !important; }\n}`,
  },
  {
    id: "gallery",
    label: "Image gallery",
    description: "A responsive grid of clickable pictures.",
    html: `<div class="gallery">\n  <a href="https://example.com" target="_blank"><img src="${GIF_ONE}" alt="picture 1" /></a>\n  <a href="https://example.com" target="_blank"><img src="${GIF_TWO}" alt="picture 2" /></a>\n  <img src="${GIF_ONE}" alt="picture 3" />\n</div>`,
    css: `.gallery {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));\n  gap: 6px;\n}\n\n.gallery img {\n  width: 100%;\n  height: auto;\n  border: 2px solid #fff;\n  box-shadow: 2px 2px 0 #000;\n}`,
  },
  {
    id: "js-tabs",
    label: "Scripted tabs",
    description: "A small tab strip driven by the profile's JavaScript tab.",
    html: `<div class="jstab-strip">\n  <button type="button" class="jstab" data-tab="one">one</button>\n  <button type="button" class="jstab" data-tab="two">two</button>\n</div>\n<div class="jstab-panel" id="jstab-one">first panel</div>\n<div class="jstab-panel" id="jstab-two" hidden>second panel</div>`,
    css: `.jstab-strip { display: flex; gap: 4px; }\n\n.jstab {\n  border: 1px solid #ff2fb5;\n  background: #1b0b2b;\n  color: #fff;\n  cursor: pointer;\n  padding: 3px 8px;\n}\n\n.jstab-panel {\n  margin-top: 6px;\n  padding: 8px;\n  border: 1px solid #ff2fb5;\n}`,
    js: `document.querySelectorAll(".jstab").forEach((button) => {\n  button.addEventListener("click", () => {\n    document.querySelectorAll(".jstab-panel").forEach((panel) => {\n      panel.hidden = panel.id !== "jstab-" + button.dataset.tab;\n    });\n  });\n});`,
  },
];
