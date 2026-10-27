import{j as U}from"./framer-motion-ByQwLIql.js";import{d as E,S as W,q as X,B as J,C as H,D as Q}from"./pixelDecor-Badgny_V.js";import{r as A}from"./react-vendor-RnMf89dk.js";const Z=`/**
 * The bones of a member's profile page.
 *
 * This file is deliberately separate from \`src/index.css\` because two very
 * different surfaces render a profile:
 *
 *   1. the real profile page — imported once from \`main.tsx\`, and
 *   2. the sandboxed preview iframe — which cannot see the app's stylesheet at
 *      all, so \`lib/sampleProfile.ts\` injects this file's text (\`?raw\`) into the
 *      frame document.
 *
 * Keeping the two in one file is what stops a preview from drifting away from
 * the real thing. Without it, decorations and falling hearts are not absolutely
 * positioned in a preview, the banner is not clipped or centred, and the boxes,
 * Top 8 grid and comment cards have no padding — everything piles up on top of
 * the banner.
 *
 * Nothing here may use a \`--site-*\` design token: the website's global theme
 * must never restyle a member's page. Colours come from the profile's own
 * generated CSS, or from the fixed defaults below.
 */

.ms-profile {
  background-color: #e5e5e5;
  /* keep every z-index a member's own CSS uses inside this stacking context,
     so a decorative overlay can never paint over the site's navigation */
  isolation: isolate;
  /* A member's page can carry custom CSS, and a saved banner can be any size:
     the page itself must still fit the space it is given. \`clip\` (not \`hidden\`)
     keeps overflowing decoration from widening the site without turning the
     page into a scroll container. */
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: clip;
}
.ms-page-bg {
  background-color: transparent;
  max-width: 100%;
  box-sizing: border-box;
}
.ms-profile-body {
  font-size: 11px;
  max-width: 100%;
  box-sizing: border-box;
}
.ms-profile-body a {
  text-decoration: underline;
}
.ms-box {
  background: #ffffff;
  border: 1px solid #6699cc;
  margin-bottom: 8px;
}
.ms-box-header {
  padding: 3px 6px;
  font-weight: bold;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.ms-box-body {
  padding: 6px;
}

/* ---- member-written HTML and prose -----------------------------------
   A member's bio, interests and custom box may contain the supported HTML.
   These rules give those elements the member's own type scale instead of the
   site chrome's, so a heading inside a profile reads as a heading there. */
.ms-rich-text {
  display: block;
  overflow-wrap: anywhere;
}
.ms-custom-html {
  display: block;
  overflow-wrap: anywhere;
}
.ms-rich-text > :first-child,
.ms-custom-html > :first-child {
  margin-top: 0;
}
.ms-rich-text > :last-child,
.ms-custom-html > :last-child {
  margin-bottom: 0;
}
.ms-rich-text p,
.ms-custom-html p {
  margin: 0 0 6px;
}
.ms-rich-text h1,
.ms-rich-text h2,
.ms-rich-text h3,
.ms-rich-text h4,
.ms-rich-text h5,
.ms-rich-text h6,
.ms-custom-html h1,
.ms-custom-html h2,
.ms-custom-html h3,
.ms-custom-html h4,
.ms-custom-html h5,
.ms-custom-html h6 {
  margin: 8px 0 4px;
  line-height: 1.2;
  font-weight: bold;
  /* the member's own colours and typeface: the website's global theme must
     never reach inside a profile's headings */
  color: inherit;
  font-family: inherit;
}
.ms-rich-text h1,
.ms-custom-html h1 {
  font-size: 19px;
}
.ms-rich-text h2,
.ms-custom-html h2 {
  font-size: 16px;
}
.ms-rich-text h3,
.ms-custom-html h3 {
  font-size: 14px;
}
.ms-rich-text h4,
.ms-rich-text h5,
.ms-rich-text h6,
.ms-custom-html h4,
.ms-custom-html h5,
.ms-custom-html h6 {
  font-size: 12px;
}
.ms-rich-text ul,
.ms-rich-text ol,
.ms-custom-html ul,
.ms-custom-html ol {
  margin: 4px 0 6px 18px;
  padding: 0;
}
.ms-rich-text li,
.ms-custom-html li {
  margin-bottom: 2px;
}
.ms-rich-text blockquote,
.ms-custom-html blockquote {
  margin: 4px 0 6px 8px;
  padding-left: 7px;
  border-left: 3px solid currentColor;
  opacity: 0.9;
}
/* pictures in member content stay inside the page, cropped to their own box */
.ms-rich-text img,
.ms-custom-html img {
  max-width: 100%;
  height: auto;
}
.ms-rich-text table,
.ms-custom-html table {
  border-collapse: collapse;
  max-width: 100%;
}
.ms-rich-text hr,
.ms-custom-html hr {
  border: none;
  border-top: 1px solid currentColor;
  opacity: 0.5;
  margin: 6px 0;
}
.ms-rich-text pre,
.ms-custom-html pre {
  margin: 4px 0;
  padding: 4px;
  overflow-x: auto;
  background: rgba(128, 128, 128, 0.14);
}
.ms-profile-table {
  border-collapse: collapse;
}
.ms-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 2px solid #003366;
  position: relative;
  overflow: hidden;
  background: #003366;
  /* the banner belongs to its container: it fills the width it is given, uses
     the saved picture as a cover crop (theme CSS sets the image itself) and
     never adds a pixel of its own width */
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
/* a saved layout may place the banner picture as an image instead of a
   background; either way it fills the strip without stretching or spilling */
.ms-banner img {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  object-fit: cover;
  object-position: center;
}
/* custom HTML can bring its own pictures: keep them inside the page too */
.ms-custom-html img {
  max-width: 100%;
  height: auto;
}
.ms-banner-title {
  font-size: 30px;
  line-height: 1.05;
  padding: 6px 10px;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.55);
  word-break: break-word;
  overflow-wrap: anywhere;
}
.ms-pic {
  text-align: center;
}
.ms-pic img {
  display: block;
  max-width: 100%;
  height: auto;
}
.ms-pic-fallback {
  border: 3px solid #003366;
  color: #33506f;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ccd9e8;
}
.ms-deco {
  position: absolute;
  pointer-events: none;
  user-select: none;
  z-index: 5;
}
.ms-deco img {
  display: block;
}
/* decorations are 16x16 pixel art: nearest-neighbour keeps every pixel square */
.ms-deco-pixel {
  image-rendering: pixelated;
}
/* ---- in-page tabs ----------------------------------------------------
   Structural rules only: every theme's generated CSS supplies the colours,
   shapes and active state. Kept here too so a bare profile never loses the
   navigation if a theme has not been saved yet. */
.ms-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  align-items: flex-end;
}
.ms-tab {
  display: inline-block;
  text-decoration: none;
  font-weight: bold;
  line-height: 1.2;
  cursor: pointer;
}
.ms-tab:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
[id^='ms-'] {
  scroll-margin-top: 12px;
}
.ms-columns {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.ms-column {
  min-width: 0;
}
@media (max-width: 560px) {
  .ms-columns {
    flex-direction: column;
  }
  .ms-columns > * {
    width: 100% !important;
    flex: 1 1 auto !important;
    min-width: 0 !important;
  }
}

/* ---- music player ----------------------------------------------------
   Colours come from the active theme through --ms-music-* custom properties
   (see buildCss). These fallbacks are the classic blue player, so the same
   component still looks finished on the standalone music library page. */
.ms-player {
  --ms-music-bg: #4a7fb5;
  --ms-music-fg: #ffffff;
  --ms-music-border: #003366;
  --ms-music-accent: #ffcc00;
  padding: 5px 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: var(--ms-music-bg);
  color: var(--ms-music-fg);
  border: 2px solid var(--ms-music-border);
  border-radius: 2px;
}
.ms-player-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.ms-player-btn {
  border: 1px solid currentColor;
  background: rgba(255, 255, 255, 0.16);
  padding: 2px 7px;
  font-weight: bold;
  line-height: 1.2;
  cursor: pointer;
  color: inherit;
  border-radius: 2px;
}
.ms-player-btn:hover {
  background: var(--ms-music-accent);
  color: #101010;
}
.ms-player-btn:focus-visible,
.ms-player-seek:focus-visible,
.ms-player-volume:focus-visible {
  outline: 2px solid var(--ms-music-accent);
  outline-offset: 2px;
}
.ms-player-prev,
.ms-player-next {
  font-size: 11px;
}
.ms-player-volume-row input {
  accent-color: var(--ms-music-accent);
}
.ms-player-list {
  border-top: 1px solid rgba(255, 255, 255, 0.35);
  padding-top: 3px;
}
.ms-player-track {
  border-radius: 2px;
}
.ms-player-track:hover {
  background: rgba(255, 255, 255, 0.14);
}
.ms-player-track-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1 1 auto;
  min-width: 0;
}
.ms-player-active {
  margin-left: auto;
  color: var(--ms-music-accent);
}
.ms-player-cover {
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  border: 1px solid currentColor;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  overflow: hidden;
}
.ms-player-cover[role='button']:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
/* the no-controls player still shows where the song is, without a seek bar */
.ms-player-bar {
  height: 6px;
  margin-top: 4px;
  border: 1px solid currentColor;
  background: rgba(255, 255, 255, 0.25);
  overflow: hidden;
}
.ms-player-bar span {
  display: block;
  height: 100%;
  background: currentColor;
  opacity: 0.55;
  transition: width 200ms linear;
}
.ms-player-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.ms-player-title {
  font-weight: bold;
  font-size: 11px;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.ms-player-sub {
  font-size: 9px;
  opacity: 0.85;
  line-height: 1.3;
}
.ms-player-seek {
  width: 100%;
  height: 14px;
  accent-color: var(--ms-music-accent);
  margin: 2px 0 0;
  cursor: pointer;
  background: transparent;
}
.ms-player-seek:disabled {
  cursor: default;
  opacity: 0.6;
}
.ms-player-volume {
  accent-color: var(--ms-music-accent);
  cursor: pointer;
}
.ms-player-error {
  font-size: 10px;
  margin-top: 3px;
  background: rgba(0, 0, 0, 0.25);
  border-left: 3px solid var(--ms-music-accent);
  padding: 2px 4px;
}
.ms-player-note {
  color: inherit;
}
/* the dancing bars next to the transport controls */
.ms-viz {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 16px;
  margin-left: auto;
}
.ms-viz span {
  display: block;
  width: 3px;
  height: 16px;
  background: currentColor;
  opacity: 0.8;
  transform: scaleY(0.25);
  transform-origin: bottom;
  animation: ms-viz-dance 900ms ease-in-out infinite alternate;
  animation-play-state: paused;
}
.ms-viz.is-playing span {
  animation-play-state: running;
}
@keyframes ms-viz-dance {
  from {
    transform: scaleY(0.18);
  }
  to {
    transform: scaleY(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ms-viz span {
    animation: none;
    transform: scaleY(0.45);
  }
}
/* a blocked automatic start is normal, so it reads as a note, not a warning */
.ms-player-note {
  font-size: 10px;
  margin-top: 3px;
  padding: 2px 4px;
  border: 1px solid currentColor;
  opacity: 0.85;
}
.ms-progress {
  height: 8px;
  border: 1px solid currentColor;
  background: rgba(255, 255, 255, 0.35);
  position: relative;
  flex: 1;
  cursor: pointer;
}
.ms-progress-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: currentColor;
  opacity: 0.6;
}
.ms-muted {
  color: #666666;
}
.ms-contact {
  width: 100%;
  border-collapse: collapse;
}
.ms-contact th {
  text-align: left;
  font-weight: bold;
  padding: 2px 4px 2px 0;
  width: 40%;
  vertical-align: top;
}
.ms-contact td {
  padding: 2px 0;
  vertical-align: top;
  word-break: break-word;
}
.ms-top8 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
}
.ms-top8-item {
  text-align: center;
  font-size: 10px;
}
.ms-top8-item img,
.ms-top8-item .ms-top8-fallback {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border: 1px solid #6699cc;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ccd9e8;
  color: #33506f;
  font-weight: bold;
}
.ms-comment {
  border-bottom: 1px dotted #bbbbbb;
  padding: 4px 0;
  display: flex;
  gap: 6px;
}
.ms-comment:last-child {
  border-bottom: none;
}
.ms-quote {
  font-family: Georgia, 'Times New Roman', serif;
  font-style: italic;
}
.ms-falling-hearts {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 4;
}
.ms-falling-hearts span {
  position: absolute;
  top: -8%;
  animation: ms-fall linear infinite;
  opacity: 0.85;
}
.ms-trail {
  position: fixed;
  pointer-events: none;
  z-index: 60;
  animation: ms-sparkle-fade 900ms ease-out forwards;
  font-size: 14px;
}
.ms-selectable {
  cursor: pointer;
}
.ms-selectable:hover {
  outline: 1px dashed #ff9900;
  outline-offset: 1px;
}
.ms-selected {
  outline: 2px solid #ff6600 !important;
  outline-offset: 1px;
}

/* the animations the decorations, hearts and trail ask for by name */
@keyframes ms-float {
  0%,
  100% {
    transform: translateY(0) rotate(var(--ms-rot, 0deg));
  }
  50% {
    transform: translateY(-9px) rotate(var(--ms-rot, 0deg));
  }
}
@keyframes ms-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
@keyframes ms-sparkle {
  0%,
  100% {
    opacity: 1;
    transform: scale(1) rotate(var(--ms-rot, 0deg));
  }
  50% {
    opacity: 0.35;
    transform: scale(0.86) rotate(var(--ms-rot, 0deg));
  }
}
@keyframes ms-fall {
  from {
    transform: translateY(-10%) rotate(0deg);
  }
  to {
    transform: translateY(1150%) rotate(220deg);
  }
}
@keyframes ms-sparkle-fade {
  from {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.15);
  }
  to {
    opacity: 0;
    transform: translate(-50%, -120%) scale(0.6);
  }
}

/* ---- box sizes and drag-to-resize -----------------------------------
   A member can drag the edge or corner of a box in the visual editor. Only the
   editor renders handles, so a published profile can never be resized by a
   visitor; the sized-box rules live here because the sandboxed preview loads
   this same sheet, which keeps a preview identical to the real page. */
.ms-box-resizable {
  position: relative;
}
.ms-box-sized {
  box-sizing: border-box;
  max-width: 100%;
  display: flex;
  flex-direction: column;
}
.ms-box-sized > .ms-box-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}
/* a slot (the real comments list, say) brings its own .ms-box: size the
   wrapper and let the inner box fill it, so both surfaces agree */
.ms-slot-box {
  margin-bottom: 8px;
}
.ms-slot-box > .ms-box {
  margin-bottom: 0;
}
.ms-slot-box.ms-box-sized > .ms-box {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.ms-slot-box.ms-box-sized > .ms-box > .ms-box-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}
.ms-player-wrap.ms-box-sized {
  display: flex;
  flex-direction: column;
  max-width: 100%;
}
.ms-player-wrap.ms-box-sized > .ms-player {
  flex: 1 1 auto;
  min-height: 0;
}
.ms-player.ms-box-sized {
  box-sizing: border-box;
  max-width: 100%;
  overflow: auto;
}
.ms-box-resizing {
  outline: 2px dashed rgba(74, 127, 181, 0.9);
  outline-offset: 1px;
  /* a drag must never select the words or drag a picture out of the box */
  user-select: none;
}
.ms-resize-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 9;
}
.ms-resize-handle {
  position: absolute;
  padding: 0;
  margin: 0;
  border: 0;
  background: none;
  pointer-events: auto;
  opacity: 0.22;
  touch-action: none;
  user-select: none;
  transition: opacity 0.12s ease;
}
.ms-resize-grip {
  display: block;
  background: #8aa4c8;
  border-radius: 2px;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.85);
  pointer-events: none;
}
.ms-box-resizable:hover .ms-resize-handle,
.ms-resize-handle:focus-visible,
.ms-resize-handle.is-active {
  opacity: 0.95;
}
.ms-resize-handle:focus-visible {
  outline: 2px solid #003366;
  outline-offset: 1px;
}
.ms-resize-n,
.ms-resize-s {
  left: 12px;
  right: 12px;
  height: 10px;
}
.ms-resize-n {
  top: -5px;
  cursor: ns-resize;
}
.ms-resize-s {
  bottom: -5px;
  cursor: ns-resize;
}
.ms-resize-e,
.ms-resize-w {
  top: 12px;
  bottom: 12px;
  width: 10px;
}
.ms-resize-e {
  right: -5px;
  cursor: ew-resize;
}
.ms-resize-w {
  left: -5px;
  cursor: ew-resize;
}
.ms-resize-n .ms-resize-grip,
.ms-resize-s .ms-resize-grip {
  width: 26px;
  height: 4px;
  margin: 3px auto;
}
.ms-resize-e .ms-resize-grip,
.ms-resize-w .ms-resize-grip {
  width: 4px;
  height: 26px;
  margin: auto 3px;
}
.ms-resize-ne,
.ms-resize-nw,
.ms-resize-se,
.ms-resize-sw {
  width: 16px;
  height: 16px;
}
.ms-resize-nw {
  top: -6px;
  left: -6px;
  cursor: nwse-resize;
}
.ms-resize-ne {
  top: -6px;
  right: -6px;
  cursor: nesw-resize;
}
.ms-resize-sw {
  bottom: -6px;
  left: -6px;
  cursor: nesw-resize;
}
.ms-resize-se {
  bottom: -6px;
  right: -6px;
  cursor: nwse-resize;
}
.ms-resize-ne .ms-resize-grip,
.ms-resize-nw .ms-resize-grip,
.ms-resize-se .ms-resize-grip,
.ms-resize-sw .ms-resize-grip {
  width: 9px;
  height: 9px;
  margin: 3px;
  border-radius: 50%;
}
/* touch screens have no hover, so the handles stay visible and get a bigger
   target — a finger can grab an edge without hunting for it */
@media (pointer: coarse) {
  .ms-resize-handle {
    opacity: 0.7;
  }
  .ms-resize-n,
  .ms-resize-s {
    height: 16px;
  }
  .ms-resize-e,
  .ms-resize-w {
    width: 16px;
  }
  .ms-resize-nw,
  .ms-resize-ne,
  .ms-resize-sw,
  .ms-resize-se {
    width: 22px;
    height: 22px;
  }
}
`,ee="/",ne=`${ee}sample/profile-song.wav`,te={displayName:"Vesper Kane",handle:"xX_vampireheart_Xx",mood:"~*~ sample profile ~*~",moodEmoticon:":(",location:"Salem, MA",age:19,bio:`This is a sample profile so you can see the layout before you apply it.

Everything here — the colours, the font, the borders, the background tiles — comes from the theme. Yours will show your own words, your top 8 and your comments instead.`,whoIdLikeToMeet:"People who still burn CDs for their friends. People who know all the words to the second verse.",interests:"black eyeliner · concert posters · mix CDs · graveyards in the rain · the smell of a venue before doors",favoriteMusic:"My Chemical Romance, Taking Back Sunday, Brand New, Thursday",favoriteMovies:"The Crow, Donnie Darko, Edward Scissorhands",favoriteTv:"Buffy, The OC, whatever is on at 3am",favoriteBooks:"Perks of Being a Wallflower, Wuthering Heights",heroes:"my older cousin who took me to my first show",songTitle:"Helena",songArtist:"My Chemical Romance",songUrl:ne,avatarUrl:"",friends:[{name:"Nova Reyes",avatarUrl:""},{name:"Juniper Ash",avatarUrl:""},{name:"Sage Lin",avatarUrl:""},{name:"Cleo Park",avatarUrl:""},{name:"Riley Graves",avatarUrl:""},{name:"Mara Vex",avatarUrl:""},{name:"Ezra Vale",avatarUrl:""},{name:"Devi Rao",avatarUrl:""}],comments:[{author:"Sage Lin",body:"the new layout is so good it's making me emotional."},{author:"Nova Reyes",body:"TOP 8 GIRLIE!! mall on saturday, wear the choker ok"},{author:"Ezra Vale",body:"left you a tag, it's the little bat one. you're welcome."}]};function o(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function L(t){return o(t).replace(/\n/g,"<br />")}function f(t){const e=typeof t=="string"?t:"";return H(e)?`<div class="ms-rich-text">${Q(e)}</div>`:L(e)}function k(t,e){if(typeof t=="string"){const n=t.trim();if(/^#[0-9a-f]{3,8}$/i.test(n)||/^rgba?\([0-9.,\s%]+\)$/i.test(n))return n}return e}const Y=["","★","♥","✦","☠","☾"],F=["details","interests","music","movies","tv","books","heroes"];function j(t,e=0){const n=k(t.colors?.headerFrom,"#003366"),i=k(t.colors?.headerTo,"#4a7fb5"),r=k(t.colors?.heading,"#001a33"),a=k(t.colors?.link,"#003399"),d=e%2===1,h=Y[e%Y.length],m=`ms-avatar-bg-${e}`,u=`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d?i:n}"/><stop offset="1" stop-color="${d?n:i}"/></linearGradient></defs><rect width="120" height="120" fill="url(#${m})"/><circle cx="60" cy="47" r="20" fill="${r}" opacity="0.85"/><path d="M22 108c4-26 72-26 76 0z" fill="${r}" opacity="0.85"/><circle cx="60" cy="60" r="54" fill="none" stroke="${a}" stroke-width="5"/>`+(h?`<text x="96" y="30" font-size="22" text-anchor="middle" fill="${a}">${h}</text>`:"")+"</svg>";return`data:image/svg+xml,${encodeURIComponent(u)}`}function D(t,e,n){if(e)return`<img src="${o(e)}" alt="${o(t)}" style="width:${n}px;height:${n}px" />`;const i=t.split(/\s+/).map(r=>r[0]??"").slice(0,2).join("");return`<div class="ms-top8-fallback" style="width:${n}px;height:${n}px">${o(i)}</div>`}function l(t,e,n,i){return`<div class="ms-box" id="ms-${n}" data-ms-part="${n}">
    <div class="ms-box-header" data-ms-part="header">${t}</div>
    <div class="ms-box-body">${e}</div>
  </div>`}function M(t,e,n){const i=e.layout.sizes?.[n];if(!i)return t;const r=["max-width:100%"];return i.width!==void 0&&r.push(`width:${i.width}px`),i.height!==void 0&&r.push(`height:${i.height}px`),t.replace(`<div class="ms-box" id="ms-${n}"`,`<div class="ms-box ms-box-sized" id="ms-${n}" style="${r.join(";")}"`)}function G(t,e,n){const i=`ms-heading${n.effects.glitterText?" ms-glitter":""}`;switch(t){case"aboutMe":return l(`<span class="${i}">About me</span>`,H(e.bio)?f(e.bio):`<div class="ms-quote">${L(e.bio)}</div>`,"aboutMe");case"whoIdLikeToMeet":return l(`<span class="${i}">Who I'd like to meet</span>`,H(e.whoIdLikeToMeet)?f(e.whoIdLikeToMeet):`<div class="ms-quote">${L(e.whoIdLikeToMeet)}</div>`,"whoIdLikeToMeet");case"details":return l(`<span class="${i}">Details</span>`,`<table class="ms-contact">
          <tr><th>Mood</th><td>${o(e.moodEmoticon)} ${o(e.mood)}</td></tr>
          <tr><th>Location</th><td>${o(e.location)}</td></tr>
          <tr><th>Age</th><td>${o(e.age??"—")}</td></tr>
          <tr><th>Member since</th><td>2006</td></tr>
          <tr><th>Views</th><td>4,218</td></tr>
        </table>`,"details");case"interests":return l(`<span class="${i}">General interests</span>`,f(e.interests),"interests");case"music":return l(`<span class="${i}">Music</span>`,f(e.favoriteMusic),"music");case"movies":return l(`<span class="${i}">Movies</span>`,f(e.favoriteMovies),"movies");case"tv":return l(`<span class="${i}">Television</span>`,f(e.favoriteTv),"tv");case"books":return l(`<span class="${i}">Books</span>`,f(e.favoriteBooks),"books");case"heroes":return l(`<span class="${i}">Heroes</span>`,f(e.heroes),"heroes");case"top8":return l(`<span class="${i}">Top 8 friends</span>`,`<div class="ms-top8">${e.friends.slice(0,8).map((r,a)=>`<div class="ms-top8-item">${D(r.name,r.avatarUrl||j(n,a+1),0)}<div>${o(r.name.split(" ")[0])}</div></div>`).join("")}</div>`,"top8");case"comments":return l(`<span class="${i}">Comments</span>`,`<div>${e.comments.map(r=>`<div class="ms-comment"><div style="flex:1"><b>${o(r.author)}</b><br /><span>${o(r.body)}</span></div></div>`).join("")}</div>`,"comments");case"testimonials":return l(`<span class="${i}">Testimonials</span>`,'<div class="ms-comment"><div style="flex:1"><b>Cleo Park</b><br /><span class="ms-quote">the nicest person i know!! always lets me borrow her eyeliner ♡</span></div></div>',"testimonials");case"friends":return l(`<span class="${i}">Friends (8)</span>`,`<div>${e.friends.map((r,a)=>`<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${D(r.name,r.avatarUrl||j(n,a%5+1),36)}<span>${o(r.name)}</span></div>`).join("")}</div>`,"friends");case"blog":return l(`<span class="${i}">Blog</span>`,"<b>the show last night (a review in feelings)</b><br /><span>Got to the venue an hour early because I wanted to stand at the front…</span>","blog");default:return""}}function se(t,e){const n=t,i=(n.layout.order?.length?n.layout.order:[...W]).filter(s=>W.includes(s)),a=i.filter(s=>F.includes(s)).map(s=>M(G(s,e,t),t,s)).join(""),d=i.filter(s=>!F.includes(s)).map(s=>M(G(s,e,t),t,s)).join(""),h=n.decorations.map(s=>{const p=`--ms-rot:${s.rotate}deg`,P=s.animation==="float"?"ms-float 6s ease-in-out infinite":s.animation==="spin"?"ms-spin 12s linear infinite":s.animation==="sparkle"?"ms-sparkle 1.6s ease-in-out infinite":"none";if(s.kind==="image")return`<img class="ms-deco" src="${o(s.value)}" alt="" style="left:${s.x}%;top:${s.y}%;width:${s.size}px;opacity:${s.opacity};${p};animation:${P}" />`;const I=X(s.value);return I?`<img class="ms-deco ms-deco-pixel" src="${I.src}" alt="" style="left:${s.x}%;top:${s.y}%;width:${s.size}px;height:${s.size}px;opacity:${s.opacity};${p};animation:${P}" />`:`<span class="ms-deco" style="left:${s.x}%;top:${s.y}%;font-size:${s.size}px;opacity:${s.opacity};line-height:1;${p};animation:${P}">${o(s.value)}</span>`}).join(""),m=n.effects.fallingHearts?`<div class="ms-falling-hearts">${Array.from({length:12}).map((s,p)=>`<span style="left:${(p*8.4+3).toFixed(1)}%;animation-duration:${(7+p%5).toFixed(1)}s;animation-delay:${(p*.7).toFixed(1)}s">♥</span>`).join("")}</div>`:"",u=n.musicPlayer.controls!==!1,c=n.layout.sizes?.musicPlayer,T=c?` class="ms-player ms-box-sized" style="max-width:100%;${c.width!==void 0?`width:${c.width}px;`:""}${c.height!==void 0?`height:${c.height}px;`:""}"`:' class="ms-player"',g=n.musicPlayer.skin==="hidden"?"":`<div${T} id="ms-player-area" data-ms-part="musicPlayer">
          <div class="ms-player-title"><b>${o(n.musicPlayer.label||"My profile song")}</b></div>
          ${e.songUrl?`<audio class="ms-player-audio"${u?" controls":""} preload="none" src="${o(e.songUrl)}"></audio>`:'<div class="ms-player-row"><button class="ms-player-btn" type="button">▶</button><span style="font-size:10px">no file attached</span></div>'}
          ${u?"":'<div class="ms-player-bar"><span style="width:0%"></span></div>'}
          <div style="font-size:10px">${o(e.songTitle)} — ${o(e.songArtist)}</div>
        </div>`,S=`<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${o(n.banner.title||e.displayName)}</div>
    </div>`,x=e.avatarUrl||j(n,0),$=`<div class="ms-pic" data-ms-part="profilePic">
      <img src="${o(x)}" alt="${o(e.displayName)}" />
    </div>`,b=n.layout.showContactBox?M(l("Contacting "+o(e.displayName.split(" ")[0]),`<table class="ms-contact">
          <tr><th>Handle</th><td>@${o(e.handle)}</td></tr>
          <tr><th>Mood</th><td>${o(e.moodEmoticon)} ${o(e.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,"contactBox"),n,"contactBox"):"",v=n.musicPlayer.position==="top"?g:"",y=n.musicPlayer.position==="left"?g:"",B=n.musicPlayer.position==="right"?g:"",N=J(n.customHtml),z=N?M(l(`<span class="ms-heading${n.effects.glitterText?" ms-glitter":""}">My own HTML</span>`,`<div class="ms-custom-html">${N}</div>`,"customHtml"),n,"customHtml"):"",C=n.layout.customHtmlPosition??"bottom",_=C==="left"?z:"",V=n.layout.columns===1?`<div style="margin-bottom:8px">${$}${y}${b}${_}</div><div>${d}${a}${B}</div>`:`<div style="display:flex;gap:8px;align-items:flex-start"><div class="ms-column" style="flex:0 0 24%;min-width:170px">${$}${y}${b}${_}${a}</div><div class="ms-column" style="flex:1 1 auto;min-width:0">${d}${B}</div></div>`,R=i.filter(s=>["aboutMe","music","top8","friends","comments"].includes(s)),q={aboutMe:"About me",music:"Music",top8:"Top 8 friends",friends:"Friends",comments:"Comments"},K=R.length>1?`<nav class="ms-tabs" aria-label="Profile sections">${R.map((s,p)=>`<a class="ms-tab${p===0?" is-active":""}" href="#ms-${s==="music"?"player-area":s}"${p===0?' aria-current="true"':""}>${o(q[s]??s)}</a>`).join("")}</nav>`:"";return`<div class="ms-profile" data-ms-part="background" style="position:relative" data-ms-variant="${o(n.design.variant)}" data-ms-texture="${o(n.design.texture)}" data-ms-skin="${o(n.musicPlayer.skin)}">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${m}${h}
        ${S}
        ${C==="top"&&z?`<div style="padding:8px 8px 0">${z}</div>`:""}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${o(e.displayName)}</div>
            <div style="font-size:10px">${o(e.mood)}</div>
          </div>
          ${K}
          ${v?`<div style="margin-bottom:8px">${v}</div>`:""}
          ${V}
          ${C==="bottom"?z:""}
        </div>
      </div>
    </div>
  </div>`}const ie=`
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Verdana, Geneva, Arial, sans-serif; font-size: 11px; background: #e5e5e5; }
  img { max-width: 100%; }
  .ms-column { min-width: 0; }
  .ms-box-header { display: flex; }
  .ms-player-audio { display: block; width: 100%; margin: 4px 0 2px; }
`;function oe(t,e,n=te,i={}){const r=i.interactive?`<script>
      (function () {
        function pick(event) {
          var node = event.target;
          while (node && node.getAttribute && !node.getAttribute('data-ms-part')) {
            node = node.parentNode;
          }
          if (!node || !node.getAttribute) return;
          parent.postMessage({ type: 'ms-select', part: node.getAttribute('data-ms-part') }, '*');
        }
        document.addEventListener('click', function (event) {
          event.preventDefault();
          pick(event);
        }, true);
        document.addEventListener('mouseover', function (event) {
          var node = event.target;
          while (node && node.getAttribute && !node.getAttribute('data-ms-part')) {
            node = node.parentNode;
          }
          if (!node || !node.getAttribute) return;
          parent.postMessage({ type: 'ms-hover', part: node.getAttribute('data-ms-part') }, '*');
        }, true);
      })();
    <\/script>`:"",a=JSON.stringify(t??E()).replace(/</g,"\\u003c");return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Theme preview</title>
<style>${ie}</style>
<style>${Z}</style>
<style>${e}</style>
</head>
<body>
${se(t??E(),n)}
<script>window.__msSettings = ${a};<\/script>
${r}
</body>
</html>`}const O=1e3,re=44,ae=112,le=56;function w(t,e,n){return Number.isFinite(t)?Math.max(e,Math.min(n,t)):e}function me(t){const e=Math.max(160,t.boxWidth||320),n=Math.max(40,t.boxHeight),i=w(e/O,.12,1),r=n/i,a=w(t.bannerHeight,40,400),d=w(t.pictureSize,80,320),h=t.playerVisible?ae:0,m=re+d+h,u=Math.min(a,w(r-m,le,a)),c=w(a+m-r,0,Math.max(0,a-u));return{scale:i,offset:c,visiblePx:r,pageHeight:Math.max(t.pageHeight,Math.ceil(c+r)+8)}}function he({settings:t,css:e,data:n,height:i=260,frameHeight:r=700,className:a,interactive:d=!1}){const h=A.useRef(null),m=t??E(),u=m.banner?.height??120,c=m.profilePic?.size??170,T=m.musicPlayer?.skin!=="hidden",[g,S]=A.useState(320);A.useEffect(()=>{const b=h.current;if(!b)return;const v=()=>S(b.clientWidth||320);if(v(),typeof ResizeObserver>"u")return;const y=new ResizeObserver(v);return y.observe(b),()=>y.disconnect()},[]);const x=me({boxWidth:g,boxHeight:i,bannerHeight:u,pictureSize:c,playerVisible:T,pageHeight:r}),$=oe(m,e,n);return U.jsx("div",{ref:h,className:a,style:{height:i,width:"100%",maxWidth:"100%",minWidth:0,boxSizing:"border-box",overflow:"hidden",contain:"layout paint",border:"1px solid var(--site-border, #6699cc)",background:"var(--site-surface-alt, #e5e5e5)",position:"relative"},children:U.jsx("iframe",{title:"Theme preview",sandbox:"",srcDoc:$,style:{position:"absolute",top:0,left:0,width:O,height:x.pageHeight,maxWidth:"none",border:"none",transform:`translateY(${-x.offset*x.scale}px) scale(${x.scale})`,transformOrigin:"top left",pointerEvents:d?"auto":"none"}})})}export{te as S,he as T,ne as a};
