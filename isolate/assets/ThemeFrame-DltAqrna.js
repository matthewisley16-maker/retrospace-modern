import{j as H}from"./framer-motion-ByQwLIql.js";import{d as C,S as L,c as W,h as A,e as Y}from"./themeCore-DHO86Sqx.js";import{r as T}from"./react-vendor-RnMf89dk.js";const F=`/**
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
.ms-player {
  padding: 5px 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ms-player-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ms-player-btn {
  border: 1px solid currentColor;
  background: rgba(255, 255, 255, 0.25);
  padding: 1px 6px;
  font-weight: bold;
  cursor: pointer;
  color: inherit;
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
  height: 10px;
  accent-color: currentColor;
  margin: 2px 0 0;
}
.ms-player-error {
  font-size: 10px;
  margin-top: 3px;
  background: rgba(0, 0, 0, 0.25);
  padding: 2px 4px;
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
`,G="/",D=`${G}sample/profile-song.wav`,V={displayName:"Vesper Kane",handle:"xX_vampireheart_Xx",mood:"~*~ sample profile ~*~",moodEmoticon:":(",location:"Salem, MA",age:19,bio:`This is a sample profile so you can see the layout before you apply it.

Everything here — the colours, the font, the borders, the background tiles — comes from the theme. Yours will show your own words, your top 8 and your comments instead.`,whoIdLikeToMeet:"People who still burn CDs for their friends. People who know all the words to the second verse.",interests:"black eyeliner · concert posters · mix CDs · graveyards in the rain · the smell of a venue before doors",favoriteMusic:"My Chemical Romance, Taking Back Sunday, Brand New, Thursday",favoriteMovies:"The Crow, Donnie Darko, Edward Scissorhands",favoriteTv:"Buffy, The OC, whatever is on at 3am",favoriteBooks:"Perks of Being a Wallflower, Wuthering Heights",heroes:"my older cousin who took me to my first show",songTitle:"Helena",songArtist:"My Chemical Romance",songUrl:D,avatarUrl:"",friends:[{name:"Nova Reyes",avatarUrl:""},{name:"Juniper Ash",avatarUrl:""},{name:"Sage Lin",avatarUrl:""},{name:"Cleo Park",avatarUrl:""},{name:"Riley Graves",avatarUrl:""},{name:"Mara Vex",avatarUrl:""},{name:"Ezra Vale",avatarUrl:""},{name:"Devi Rao",avatarUrl:""}],comments:[{author:"Sage Lin",body:"the new layout is so good it's making me emotional."},{author:"Nova Reyes",body:"TOP 8 GIRLIE!! mall on saturday, wear the choker ok"},{author:"Ezra Vale",body:"left you a tag, it's the little bat one. you're welcome."}]};function o(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function E(t){return o(t).replace(/\n/g,"<br />")}function f(t){const e=typeof t=="string"?t:"";return A(e)?`<div class="ms-rich-text">${Y(e)}</div>`:E(e)}function k(t,e){if(typeof t=="string"){const n=t.trim();if(/^#[0-9a-f]{3,8}$/i.test(n)||/^rgba?\([0-9.,\s%]+\)$/i.test(n))return n}return e}const j=["","★","♥","✦","☠","☾"],N=["details","interests","music","movies","tv","books","heroes"];function P(t,e=0){const n=k(t.colors?.headerFrom,"#003366"),s=k(t.colors?.headerTo,"#4a7fb5"),a=k(t.colors?.heading,"#001a33"),r=k(t.colors?.link,"#003399"),c=e%2===1,p=j[e%j.length],m=`ms-avatar-bg-${e}`,d=`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c?s:n}"/><stop offset="1" stop-color="${c?n:s}"/></linearGradient></defs><rect width="120" height="120" fill="url(#${m})"/><circle cx="60" cy="47" r="20" fill="${a}" opacity="0.85"/><path d="M22 108c4-26 72-26 76 0z" fill="${a}" opacity="0.85"/><circle cx="60" cy="60" r="54" fill="none" stroke="${r}" stroke-width="5"/>`+(p?`<text x="96" y="30" font-size="22" text-anchor="middle" fill="${r}">${p}</text>`:"")+"</svg>";return`data:image/svg+xml,${encodeURIComponent(d)}`}function _(t,e,n){if(e)return`<img src="${o(e)}" alt="${o(t)}" style="width:${n}px;height:${n}px" />`;const s=t.split(/\s+/).map(a=>a[0]??"").slice(0,2).join("");return`<div class="ms-top8-fallback" style="width:${n}px;height:${n}px">${o(s)}</div>`}function l(t,e,n,s){return`<div class="ms-box" data-ms-part="${n}">
    <div class="ms-box-header" data-ms-part="header">${t}</div>
    <div class="ms-box-body">${e}</div>
  </div>`}function B(t,e,n){const s=`ms-heading${n.effects.glitterText?" ms-glitter":""}`;switch(t){case"aboutMe":return l(`<span class="${s}">About me</span>`,A(e.bio)?f(e.bio):`<div class="ms-quote">${E(e.bio)}</div>`,"aboutMe");case"whoIdLikeToMeet":return l(`<span class="${s}">Who I'd like to meet</span>`,A(e.whoIdLikeToMeet)?f(e.whoIdLikeToMeet):`<div class="ms-quote">${E(e.whoIdLikeToMeet)}</div>`,"whoIdLikeToMeet");case"details":return l(`<span class="${s}">Details</span>`,`<table class="ms-contact">
          <tr><th>Mood</th><td>${o(e.moodEmoticon)} ${o(e.mood)}</td></tr>
          <tr><th>Location</th><td>${o(e.location)}</td></tr>
          <tr><th>Age</th><td>${o(e.age??"—")}</td></tr>
          <tr><th>Member since</th><td>2006</td></tr>
          <tr><th>Views</th><td>4,218</td></tr>
        </table>`,"details");case"interests":return l(`<span class="${s}">General interests</span>`,f(e.interests),"interests");case"music":return l(`<span class="${s}">Music</span>`,f(e.favoriteMusic),"music");case"movies":return l(`<span class="${s}">Movies</span>`,f(e.favoriteMovies),"movies");case"tv":return l(`<span class="${s}">Television</span>`,f(e.favoriteTv),"tv");case"books":return l(`<span class="${s}">Books</span>`,f(e.favoriteBooks),"books");case"heroes":return l(`<span class="${s}">Heroes</span>`,f(e.heroes),"heroes");case"top8":return l(`<span class="${s}">Top 8 friends</span>`,`<div class="ms-top8">${e.friends.slice(0,8).map((a,r)=>`<div class="ms-top8-item">${_(a.name,a.avatarUrl||P(n,r+1),0)}<div>${o(a.name.split(" ")[0])}</div></div>`).join("")}</div>`,"top8");case"comments":return l(`<span class="${s}">Comments</span>`,`<div>${e.comments.map(a=>`<div class="ms-comment"><div style="flex:1"><b>${o(a.author)}</b><br /><span>${o(a.body)}</span></div></div>`).join("")}</div>`,"comments");case"testimonials":return l(`<span class="${s}">Testimonials</span>`,'<div class="ms-comment"><div style="flex:1"><b>Cleo Park</b><br /><span class="ms-quote">the nicest person i know!! always lets me borrow her eyeliner ♡</span></div></div>',"testimonials");case"friends":return l(`<span class="${s}">Friends (8)</span>`,`<div>${e.friends.map((a,r)=>`<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${_(a.name,a.avatarUrl||P(n,r%5+1),36)}<span>${o(a.name)}</span></div>`).join("")}</div>`,"friends");case"blog":return l(`<span class="${s}">Blog</span>`,"<b>the show last night (a review in feelings)</b><br /><span>Got to the venue an hour early because I wanted to stand at the front…</span>","blog");default:return""}}function O(t,e){const n=t,s=(n.layout.order?.length?n.layout.order:[...L]).filter(i=>L.includes(i)),r=s.filter(i=>N.includes(i)).map(i=>B(i,e,t)).join(""),c=s.filter(i=>!N.includes(i)).map(i=>B(i,e,t)).join(""),p=n.decorations.map(i=>{const b=`--ms-rot:${i.rotate}deg`,S=i.animation==="float"?"ms-float 6s ease-in-out infinite":i.animation==="spin"?"ms-spin 12s linear infinite":i.animation==="sparkle"?"ms-sparkle 1.6s ease-in-out infinite":"none";return i.kind==="image"?`<img class="ms-deco" src="${o(i.value)}" alt="" style="left:${i.x}%;top:${i.y}%;width:${i.size}px;opacity:${i.opacity};${b};animation:${S}" />`:`<span class="ms-deco" style="left:${i.x}%;top:${i.y}%;font-size:${i.size}px;opacity:${i.opacity};line-height:1;${b};animation:${S}">${o(i.value)}</span>`}).join(""),m=n.effects.fallingHearts?`<div class="ms-falling-hearts">${Array.from({length:12}).map((i,b)=>`<span style="left:${(b*8.4+3).toFixed(1)}%;animation-duration:${(7+b%5).toFixed(1)}s;animation-delay:${(b*.7).toFixed(1)}s">♥</span>`).join("")}</div>`:"",d=n.musicPlayer.controls!==!1,h=n.musicPlayer.skin==="hidden"?"":`<div class="ms-player" data-ms-part="musicPlayer">
          <div class="ms-player-title"><b>${o(n.musicPlayer.label||"My profile song")}</b></div>
          ${e.songUrl?`<audio class="ms-player-audio"${d?" controls":""} preload="none" src="${o(e.songUrl)}"></audio>`:'<div class="ms-player-row"><button class="ms-player-btn" type="button">▶</button><span style="font-size:10px">no file attached</span></div>'}
          ${d?"":'<div class="ms-player-bar"><span style="width:0%"></span></div>'}
          <div style="font-size:10px">${o(e.songTitle)} — ${o(e.songArtist)}</div>
        </div>`,z=`<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${o(n.banner.title||e.displayName)}</div>
    </div>`,M=e.avatarUrl||P(n,0),w=`<div class="ms-pic" data-ms-part="profilePic">
      <img src="${o(M)}" alt="${o(e.displayName)}" />
    </div>`,u=n.layout.showContactBox?l("Contacting "+o(e.displayName.split(" ")[0]),`<table class="ms-contact">
          <tr><th>Handle</th><td>@${o(e.handle)}</td></tr>
          <tr><th>Mood</th><td>${o(e.moodEmoticon)} ${o(e.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,"contactBox"):"",$=n.musicPlayer.position==="top"?h:"",g=n.musicPlayer.position==="left"?h:"",x=n.musicPlayer.position==="right"?h:"",y=W(n.customHtml),I=y?l(`<span class="ms-heading${n.effects.glitterText?" ms-glitter":""}">My own HTML</span>`,`<div class="ms-custom-html">${y}</div>`,"customHtml"):"",U=n.layout.columns===1?`<div style="margin-bottom:8px">${w}${g}${u}</div><div>${c}${r}${x}</div>`:`<div style="display:flex;gap:8px;align-items:flex-start"><div class="ms-column" style="flex:0 0 24%;min-width:170px">${w}${g}${u}${r}</div><div class="ms-column" style="flex:1 1 auto;min-width:0">${c}${x}</div></div>`;return`<div class="ms-profile" data-ms-part="background" style="position:relative">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${m}${p}
        ${z}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${o(e.displayName)}</div>
            <div style="font-size:10px">${o(e.mood)}</div>
          </div>
          ${$?`<div style="margin-bottom:8px">${$}</div>`:""}
          ${U}
          ${I}
        </div>
      </div>
    </div>
  </div>`}const q=`
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Verdana, Geneva, Arial, sans-serif; font-size: 11px; background: #e5e5e5; }
  img { max-width: 100%; }
  .ms-column { min-width: 0; }
  .ms-box-header { display: flex; }
  .ms-player-audio { display: block; width: 100%; margin: 4px 0 2px; }
`;function K(t,e,n=V,s={}){const a=s.interactive?`<script>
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
<style>${q}</style>
<style>${F}</style>
<style>${e}</style>
</head>
<body>
${O(t??C(),n)}
<script>window.__msSettings = ${r};<\/script>
${a}
</body>
</html>`}const R=1e3,X=44,J=112,Q=56;function v(t,e,n){return Number.isFinite(t)?Math.max(e,Math.min(n,t)):e}function Z(t){const e=Math.max(160,t.boxWidth||320),n=Math.max(40,t.boxHeight),s=v(e/R,.12,1),a=n/s,r=v(t.bannerHeight,40,400),c=v(t.pictureSize,80,320),p=t.playerVisible?J:0,m=X+c+p,d=Math.min(r,v(a-m,Q,r)),h=v(r+m-a,0,Math.max(0,r-d));return{scale:s,offset:h,visiblePx:a,pageHeight:Math.max(t.pageHeight,Math.ceil(h+a)+8)}}function se({settings:t,css:e,data:n,height:s=260,frameHeight:a=700,className:r,interactive:c=!1}){const p=T.useRef(null),m=t??C(),d=m.banner?.height??120,h=m.profilePic?.size??170,z=m.musicPlayer?.skin!=="hidden",[M,w]=T.useState(320);T.useEffect(()=>{const g=p.current;if(!g)return;const x=()=>w(g.clientWidth||320);if(x(),typeof ResizeObserver>"u")return;const y=new ResizeObserver(x);return y.observe(g),()=>y.disconnect()},[]);const u=Z({boxWidth:M,boxHeight:s,bannerHeight:d,pictureSize:h,playerVisible:z,pageHeight:a}),$=K(m,e,n);return H.jsx("div",{ref:p,className:r,style:{height:s,width:"100%",maxWidth:"100%",minWidth:0,boxSizing:"border-box",overflow:"hidden",contain:"layout paint",border:"1px solid var(--site-border, #6699cc)",background:"var(--site-surface-alt, #e5e5e5)",position:"relative"},children:H.jsx("iframe",{title:"Theme preview",sandbox:"",srcDoc:$,style:{position:"absolute",top:0,left:0,width:R,height:u.pageHeight,maxWidth:"none",border:"none",transform:`translateY(${-u.offset*u.scale}px) scale(${u.scale})`,transformOrigin:"top left",pointerEvents:c?"auto":"none"}})})}export{se as T};
