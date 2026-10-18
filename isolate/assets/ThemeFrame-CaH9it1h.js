import{j}from"./framer-motion-ByQwLIql.js";import{d as C,S as L,j as G,k as S,l as D}from"./themeCore-C90sNMjQ.js";import{r as T}from"./react-vendor-RnMf89dk.js";const V=`/**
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
`,K="/",O=`${K}sample/profile-song.wav`,q={displayName:"Vesper Kane",handle:"xX_vampireheart_Xx",mood:"~*~ sample profile ~*~",moodEmoticon:":(",location:"Salem, MA",age:19,bio:`This is a sample profile so you can see the layout before you apply it.

Everything here — the colours, the font, the borders, the background tiles — comes from the theme. Yours will show your own words, your top 8 and your comments instead.`,whoIdLikeToMeet:"People who still burn CDs for their friends. People who know all the words to the second verse.",interests:"black eyeliner · concert posters · mix CDs · graveyards in the rain · the smell of a venue before doors",favoriteMusic:"My Chemical Romance, Taking Back Sunday, Brand New, Thursday",favoriteMovies:"The Crow, Donnie Darko, Edward Scissorhands",favoriteTv:"Buffy, The OC, whatever is on at 3am",favoriteBooks:"Perks of Being a Wallflower, Wuthering Heights",heroes:"my older cousin who took me to my first show",songTitle:"Helena",songArtist:"My Chemical Romance",songUrl:O,avatarUrl:"",friends:[{name:"Nova Reyes",avatarUrl:""},{name:"Juniper Ash",avatarUrl:""},{name:"Sage Lin",avatarUrl:""},{name:"Cleo Park",avatarUrl:""},{name:"Riley Graves",avatarUrl:""},{name:"Mara Vex",avatarUrl:""},{name:"Ezra Vale",avatarUrl:""},{name:"Devi Rao",avatarUrl:""}],comments:[{author:"Sage Lin",body:"the new layout is so good it's making me emotional."},{author:"Nova Reyes",body:"TOP 8 GIRLIE!! mall on saturday, wear the choker ok"},{author:"Ezra Vale",body:"left you a tag, it's the little bat one. you're welcome."}]};function i(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function A(t){return i(t).replace(/\n/g,"<br />")}function u(t){const n=typeof t=="string"?t:"";return S(n)?`<div class="ms-rich-text">${D(n)}</div>`:A(n)}function k(t,n){if(typeof t=="string"){const e=t.trim();if(/^#[0-9a-f]{3,8}$/i.test(e)||/^rgba?\([0-9.,\s%]+\)$/i.test(e))return e}return n}const N=["","★","♥","✦","☠","☾"],_=["details","interests","music","movies","tv","books","heroes"];function P(t,n=0){const e=k(t.colors?.headerFrom,"#003366"),o=k(t.colors?.headerTo,"#4a7fb5"),a=k(t.colors?.heading,"#001a33"),r=k(t.colors?.link,"#003399"),c=n%2===1,p=N[n%N.length],m=`ms-avatar-bg-${n}`,h=`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c?o:e}"/><stop offset="1" stop-color="${c?e:o}"/></linearGradient></defs><rect width="120" height="120" fill="url(#${m})"/><circle cx="60" cy="47" r="20" fill="${a}" opacity="0.85"/><path d="M22 108c4-26 72-26 76 0z" fill="${a}" opacity="0.85"/><circle cx="60" cy="60" r="54" fill="none" stroke="${r}" stroke-width="5"/>`+(p?`<text x="96" y="30" font-size="22" text-anchor="middle" fill="${r}">${p}</text>`:"")+"</svg>";return`data:image/svg+xml,${encodeURIComponent(h)}`}function B(t,n,e){if(n)return`<img src="${i(n)}" alt="${i(t)}" style="width:${e}px;height:${e}px" />`;const o=t.split(/\s+/).map(a=>a[0]??"").slice(0,2).join("");return`<div class="ms-top8-fallback" style="width:${e}px;height:${e}px">${i(o)}</div>`}function l(t,n,e,o){return`<div class="ms-box" id="ms-${e}" data-ms-part="${e}">
    <div class="ms-box-header" data-ms-part="header">${t}</div>
    <div class="ms-box-body">${n}</div>
  </div>`}function R(t,n,e){const o=`ms-heading${e.effects.glitterText?" ms-glitter":""}`;switch(t){case"aboutMe":return l(`<span class="${o}">About me</span>`,S(n.bio)?u(n.bio):`<div class="ms-quote">${A(n.bio)}</div>`,"aboutMe");case"whoIdLikeToMeet":return l(`<span class="${o}">Who I'd like to meet</span>`,S(n.whoIdLikeToMeet)?u(n.whoIdLikeToMeet):`<div class="ms-quote">${A(n.whoIdLikeToMeet)}</div>`,"whoIdLikeToMeet");case"details":return l(`<span class="${o}">Details</span>`,`<table class="ms-contact">
          <tr><th>Mood</th><td>${i(n.moodEmoticon)} ${i(n.mood)}</td></tr>
          <tr><th>Location</th><td>${i(n.location)}</td></tr>
          <tr><th>Age</th><td>${i(n.age??"—")}</td></tr>
          <tr><th>Member since</th><td>2006</td></tr>
          <tr><th>Views</th><td>4,218</td></tr>
        </table>`,"details");case"interests":return l(`<span class="${o}">General interests</span>`,u(n.interests),"interests");case"music":return l(`<span class="${o}">Music</span>`,u(n.favoriteMusic),"music");case"movies":return l(`<span class="${o}">Movies</span>`,u(n.favoriteMovies),"movies");case"tv":return l(`<span class="${o}">Television</span>`,u(n.favoriteTv),"tv");case"books":return l(`<span class="${o}">Books</span>`,u(n.favoriteBooks),"books");case"heroes":return l(`<span class="${o}">Heroes</span>`,u(n.heroes),"heroes");case"top8":return l(`<span class="${o}">Top 8 friends</span>`,`<div class="ms-top8">${n.friends.slice(0,8).map((a,r)=>`<div class="ms-top8-item">${B(a.name,a.avatarUrl||P(e,r+1),0)}<div>${i(a.name.split(" ")[0])}</div></div>`).join("")}</div>`,"top8");case"comments":return l(`<span class="${o}">Comments</span>`,`<div>${n.comments.map(a=>`<div class="ms-comment"><div style="flex:1"><b>${i(a.author)}</b><br /><span>${i(a.body)}</span></div></div>`).join("")}</div>`,"comments");case"testimonials":return l(`<span class="${o}">Testimonials</span>`,'<div class="ms-comment"><div style="flex:1"><b>Cleo Park</b><br /><span class="ms-quote">the nicest person i know!! always lets me borrow her eyeliner ♡</span></div></div>',"testimonials");case"friends":return l(`<span class="${o}">Friends (8)</span>`,`<div>${n.friends.map((a,r)=>`<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${B(a.name,a.avatarUrl||P(e,r%5+1),36)}<span>${i(a.name)}</span></div>`).join("")}</div>`,"friends");case"blog":return l(`<span class="${o}">Blog</span>`,"<b>the show last night (a review in feelings)</b><br /><span>Got to the venue an hour early because I wanted to stand at the front…</span>","blog");default:return""}}function X(t,n){const e=t,o=(e.layout.order?.length?e.layout.order:[...L]).filter(s=>L.includes(s)),r=o.filter(s=>_.includes(s)).map(s=>R(s,n,t)).join(""),c=o.filter(s=>!_.includes(s)).map(s=>R(s,n,t)).join(""),p=e.decorations.map(s=>{const d=`--ms-rot:${s.rotate}deg`,H=s.animation==="float"?"ms-float 6s ease-in-out infinite":s.animation==="spin"?"ms-spin 12s linear infinite":s.animation==="sparkle"?"ms-sparkle 1.6s ease-in-out infinite":"none";return s.kind==="image"?`<img class="ms-deco" src="${i(s.value)}" alt="" style="left:${s.x}%;top:${s.y}%;width:${s.size}px;opacity:${s.opacity};${d};animation:${H}" />`:`<span class="ms-deco" style="left:${s.x}%;top:${s.y}%;font-size:${s.size}px;opacity:${s.opacity};line-height:1;${d};animation:${H}">${i(s.value)}</span>`}).join(""),m=e.effects.fallingHearts?`<div class="ms-falling-hearts">${Array.from({length:12}).map((s,d)=>`<span style="left:${(d*8.4+3).toFixed(1)}%;animation-duration:${(7+d%5).toFixed(1)}s;animation-delay:${(d*.7).toFixed(1)}s">♥</span>`).join("")}</div>`:"",h=e.musicPlayer.controls!==!1,f=e.musicPlayer.skin==="hidden"?"":`<div class="ms-player" id="ms-player-area" data-ms-part="musicPlayer">
          <div class="ms-player-title"><b>${i(e.musicPlayer.label||"My profile song")}</b></div>
          ${n.songUrl?`<audio class="ms-player-audio"${h?" controls":""} preload="none" src="${i(n.songUrl)}"></audio>`:'<div class="ms-player-row"><button class="ms-player-btn" type="button">▶</button><span style="font-size:10px">no file attached</span></div>'}
          ${h?"":'<div class="ms-player-bar"><span style="width:0%"></span></div>'}
          <div style="font-size:10px">${i(n.songTitle)} — ${i(n.songArtist)}</div>
        </div>`,z=`<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${i(e.banner.title||n.displayName)}</div>
    </div>`,M=n.avatarUrl||P(e,0),w=`<div class="ms-pic" data-ms-part="profilePic">
      <img src="${i(M)}" alt="${i(n.displayName)}" />
    </div>`,g=e.layout.showContactBox?l("Contacting "+i(n.displayName.split(" ")[0]),`<table class="ms-contact">
          <tr><th>Handle</th><td>@${i(n.handle)}</td></tr>
          <tr><th>Mood</th><td>${i(n.moodEmoticon)} ${i(n.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,"contactBox"):"",$=e.musicPlayer.position==="top"?f:"",b=e.musicPlayer.position==="left"?f:"",x=e.musicPlayer.position==="right"?f:"",v=G(e.customHtml),U=v?l(`<span class="ms-heading${e.effects.glitterText?" ms-glitter":""}">My own HTML</span>`,`<div class="ms-custom-html">${v}</div>`,"customHtml"):"",W=e.layout.columns===1?`<div style="margin-bottom:8px">${w}${b}${g}</div><div>${c}${r}${x}</div>`:`<div style="display:flex;gap:8px;align-items:flex-start"><div class="ms-column" style="flex:0 0 24%;min-width:170px">${w}${b}${g}${r}</div><div class="ms-column" style="flex:1 1 auto;min-width:0">${c}${x}</div></div>`,E=o.filter(s=>["aboutMe","music","top8","friends","comments"].includes(s)),Y={aboutMe:"About me",music:"Music",top8:"Top 8 friends",friends:"Friends",comments:"Comments"},F=E.length>1?`<nav class="ms-tabs" aria-label="Profile sections">${E.map((s,d)=>`<a class="ms-tab${d===0?" is-active":""}" href="#ms-${s==="music"?"player-area":s}"${d===0?' aria-current="true"':""}>${i(Y[s]??s)}</a>`).join("")}</nav>`:"";return`<div class="ms-profile" data-ms-part="background" style="position:relative" data-ms-variant="${i(e.design.variant)}" data-ms-texture="${i(e.design.texture)}" data-ms-skin="${i(e.musicPlayer.skin)}">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${m}${p}
        ${z}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${i(n.displayName)}</div>
            <div style="font-size:10px">${i(n.mood)}</div>
          </div>
          ${F}
          ${$?`<div style="margin-bottom:8px">${$}</div>`:""}
          ${W}
          ${U}
        </div>
      </div>
    </div>
  </div>`}const J=`
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Verdana, Geneva, Arial, sans-serif; font-size: 11px; background: #e5e5e5; }
  img { max-width: 100%; }
  .ms-column { min-width: 0; }
  .ms-box-header { display: flex; }
  .ms-player-audio { display: block; width: 100%; margin: 4px 0 2px; }
`;function Q(t,n,e=q,o={}){const a=o.interactive?`<script>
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
    <\/script>`:"",r=JSON.stringify(t??C()).replace(/</g,"\\u003c");return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Theme preview</title>
<style>${J}</style>
<style>${V}</style>
<style>${n}</style>
</head>
<body>
${X(t??C(),e)}
<script>window.__msSettings = ${r};<\/script>
${a}
</body>
</html>`}const I=1e3,Z=44,nn=112,en=56;function y(t,n,e){return Number.isFinite(t)?Math.max(n,Math.min(e,t)):n}function tn(t){const n=Math.max(160,t.boxWidth||320),e=Math.max(40,t.boxHeight),o=y(n/I,.12,1),a=e/o,r=y(t.bannerHeight,40,400),c=y(t.pictureSize,80,320),p=t.playerVisible?nn:0,m=Z+c+p,h=Math.min(r,y(a-m,en,r)),f=y(r+m-a,0,Math.max(0,r-h));return{scale:o,offset:f,visiblePx:a,pageHeight:Math.max(t.pageHeight,Math.ceil(f+a)+8)}}function rn({settings:t,css:n,data:e,height:o=260,frameHeight:a=700,className:r,interactive:c=!1}){const p=T.useRef(null),m=t??C(),h=m.banner?.height??120,f=m.profilePic?.size??170,z=m.musicPlayer?.skin!=="hidden",[M,w]=T.useState(320);T.useEffect(()=>{const b=p.current;if(!b)return;const x=()=>w(b.clientWidth||320);if(x(),typeof ResizeObserver>"u")return;const v=new ResizeObserver(x);return v.observe(b),()=>v.disconnect()},[]);const g=tn({boxWidth:M,boxHeight:o,bannerHeight:h,pictureSize:f,playerVisible:z,pageHeight:a}),$=Q(m,n,e);return j.jsx("div",{ref:p,className:r,style:{height:o,width:"100%",maxWidth:"100%",minWidth:0,boxSizing:"border-box",overflow:"hidden",contain:"layout paint",border:"1px solid var(--site-border, #6699cc)",background:"var(--site-surface-alt, #e5e5e5)",position:"relative"},children:j.jsx("iframe",{title:"Theme preview",sandbox:"",srcDoc:$,style:{position:"absolute",top:0,left:0,width:I,height:g.pageHeight,maxWidth:"none",border:"none",transform:`translateY(${-g.offset*g.scale}px) scale(${g.scale})`,transformOrigin:"top left",pointerEvents:c?"auto":"none"}})})}export{rn as T};
