import{j as M}from"./framer-motion-ByQwLIql.js";import{d as k,S as U,c as L}from"./themeCore-D2qCVe3-.js";import{r as $}from"./react-vendor-RnMf89dk.js";const R=`/**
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
}
.ms-page-bg {
  background-color: transparent;
}
.ms-profile-body {
  font-size: 11px;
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
}
.ms-banner-title {
  font-size: 30px;
  line-height: 1.05;
  padding: 6px 10px;
  width: 100%;
  text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.55);
  word-break: break-word;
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
`,B="/",N=`${B}sample/profile-song.wav`,H={displayName:"Vesper Kane",handle:"xX_vampireheart_Xx",mood:"~*~ sample profile ~*~",moodEmoticon:":(",location:"Salem, MA",age:19,bio:`This is a sample profile so you can see the layout before you apply it.

Everything here — the colours, the font, the borders, the background tiles — comes from the theme. Yours will show your own words, your top 8 and your comments instead.`,whoIdLikeToMeet:"People who still burn CDs for their friends. People who know all the words to the second verse.",interests:"black eyeliner · concert posters · mix CDs · graveyards in the rain · the smell of a venue before doors",favoriteMusic:"My Chemical Romance, Taking Back Sunday, Brand New, Thursday",favoriteMovies:"The Crow, Donnie Darko, Edward Scissorhands",favoriteTv:"Buffy, The OC, whatever is on at 3am",favoriteBooks:"Perks of Being a Wallflower, Wuthering Heights",heroes:"my older cousin who took me to my first show",songTitle:"Helena",songArtist:"My Chemical Romance",songUrl:N,avatarUrl:"",friends:[{name:"Nova Reyes",avatarUrl:""},{name:"Juniper Ash",avatarUrl:""},{name:"Sage Lin",avatarUrl:""},{name:"Cleo Park",avatarUrl:""},{name:"Riley Graves",avatarUrl:""},{name:"Mara Vex",avatarUrl:""},{name:"Ezra Vale",avatarUrl:""},{name:"Devi Rao",avatarUrl:""}],comments:[{author:"Sage Lin",body:"the new layout is so good it's making me emotional."},{author:"Nova Reyes",body:"TOP 8 GIRLIE!! mall on saturday, wear the choker ok"},{author:"Ezra Vale",body:"left you a tag, it's the little bat one. you're welcome."}]};function s(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function d(t){return s(t).replace(/\n/g,"<br />")}function y(t,e){if(typeof t=="string"){const n=t.trim();if(/^#[0-9a-f]{3,8}$/i.test(n)||/^rgba?\([0-9.,\s%]+\)$/i.test(n))return n}return e}const A=["","★","♥","✦","☠","☾"];function T(t,e=0){const n=y(t.colors?.headerFrom,"#003366"),o=y(t.colors?.headerTo,"#4a7fb5"),a=y(t.colors?.heading,"#001a33"),l=y(t.colors?.link,"#003399"),f=e%2===1,c=A[e%A.length],m=`ms-avatar-bg-${e}`,h=`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f?o:n}"/><stop offset="1" stop-color="${f?n:o}"/></linearGradient></defs><rect width="120" height="120" fill="url(#${m})"/><circle cx="60" cy="47" r="20" fill="${a}" opacity="0.85"/><path d="M22 108c4-26 72-26 76 0z" fill="${a}" opacity="0.85"/><circle cx="60" cy="60" r="54" fill="none" stroke="${l}" stroke-width="5"/>`+(c?`<text x="96" y="30" font-size="22" text-anchor="middle" fill="${l}">${c}</text>`:"")+"</svg>";return`data:image/svg+xml,${encodeURIComponent(h)}`}function S(t,e,n){if(e)return`<img src="${s(e)}" alt="${s(t)}" style="width:${n}px;height:${n}px" />`;const o=t.split(/\s+/).map(a=>a[0]??"").slice(0,2).join("");return`<div class="ms-top8-fallback" style="width:${n}px;height:${n}px">${s(o)}</div>`}function i(t,e,n,o){return`<div class="ms-box" data-ms-part="${n}">
    <div class="ms-box-header" data-ms-part="header">${s(t)}</div>
    <div class="ms-box-body">${e}</div>
  </div>`}function p(t,e,n){const o=`ms-heading${n.effects.glitterText?" ms-glitter":""}`;switch(t){case"aboutMe":return i(`<span class="${o}">About me</span>`,`<div class="ms-quote">${d(e.bio)}</div>`,"aboutMe");case"whoIdLikeToMeet":return i(`<span class="${o}">Who I'd like to meet</span>`,`<div class="ms-quote">${d(e.whoIdLikeToMeet)}</div>`,"whoIdLikeToMeet");case"details":return i(`<span class="${o}">Details</span>`,`<table class="ms-contact">
          <tr><th>Mood</th><td>${s(e.moodEmoticon)} ${s(e.mood)}</td></tr>
          <tr><th>Location</th><td>${s(e.location)}</td></tr>
          <tr><th>Age</th><td>${s(e.age??"—")}</td></tr>
          <tr><th>Member since</th><td>2006</td></tr>
          <tr><th>Views</th><td>4,218</td></tr>
        </table>`,"details");case"interests":return i(`<span class="${o}">General interests</span>`,d(e.interests),"interests");case"music":return i(`<span class="${o}">Music</span>`,d(e.favoriteMusic),"music");case"movies":return i(`<span class="${o}">Movies</span>`,d(e.favoriteMovies),"movies");case"tv":return i(`<span class="${o}">Television</span>`,d(e.favoriteTv),"tv");case"books":return i(`<span class="${o}">Books</span>`,d(e.favoriteBooks),"books");case"heroes":return i(`<span class="${o}">Heroes</span>`,d(e.heroes),"heroes");case"top8":return i(`<span class="${o}">Top 8 friends</span>`,`<div class="ms-top8">${e.friends.slice(0,8).map((a,l)=>`<div class="ms-top8-item">${S(a.name,a.avatarUrl||T(n,l+1),0)}<div>${s(a.name.split(" ")[0])}</div></div>`).join("")}</div>`,"top8");case"comments":return i(`<span class="${o}">Comments</span>`,`<div>${e.comments.map(a=>`<div class="ms-comment"><div style="flex:1"><b>${s(a.author)}</b><br /><span>${s(a.body)}</span></div></div>`).join("")}</div>`,"comments");case"testimonials":return i(`<span class="${o}">Testimonials</span>`,'<div class="ms-comment"><div style="flex:1"><b>Cleo Park</b><br /><span class="ms-quote">the nicest person i know!! always lets me borrow her eyeliner ♡</span></div></div>',"testimonials");case"friends":return i(`<span class="${o}">Friends (8)</span>`,`<div>${e.friends.map((a,l)=>`<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${S(a.name,a.avatarUrl||T(n,l%5+1),36)}<span>${s(a.name)}</span></div>`).join("")}</div>`,"friends");case"blog":return i(`<span class="${o}">Blog</span>`,"<b>the show last night (a review in feelings)</b><br /><span>Got to the venue an hour early because I wanted to stand at the front…</span>","blog");default:return""}}function _(t,e){const n=t,a=(n.layout.order?.length?n.layout.order:[...U]).filter(r=>r!=="details"&&r!=="interests").map(r=>p(r,e,t)).join(""),l=[p("details",e,t),p("interests",e,t),p("music",e,t),p("movies",e,t),p("tv",e,t),p("books",e,t),p("heroes",e,t)].join(""),f=n.decorations.map(r=>{const u=`--ms-rot:${r.rotate}deg`,C=r.animation==="float"?"ms-float 6s ease-in-out infinite":r.animation==="spin"?"ms-spin 12s linear infinite":r.animation==="sparkle"?"ms-sparkle 1.6s ease-in-out infinite":"none";return r.kind==="image"?`<img class="ms-deco" src="${s(r.value)}" alt="" style="left:${r.x}%;top:${r.y}%;width:${r.size}px;opacity:${r.opacity};${u};animation:${C}" />`:`<span class="ms-deco" style="left:${r.x}%;top:${r.y}%;font-size:${r.size}px;opacity:${r.opacity};line-height:1;${u};animation:${C}">${s(r.value)}</span>`}).join(""),c=n.effects.fallingHearts?`<div class="ms-falling-hearts">${Array.from({length:12}).map((r,u)=>`<span style="left:${(u*8.4+3).toFixed(1)}%;animation-duration:${(7+u%5).toFixed(1)}s;animation-delay:${(u*.7).toFixed(1)}s">♥</span>`).join("")}</div>`:"",m=n.musicPlayer.controls!==!1,h=n.musicPlayer.skin==="hidden"?"":`<div class="ms-player" data-ms-part="musicPlayer">
          <div class="ms-player-title"><b>${s(n.musicPlayer.label||"My profile song")}</b></div>
          ${e.songUrl?`<audio class="ms-player-audio"${m?" controls":""} preload="none" src="${s(e.songUrl)}"></audio>`:'<div class="ms-player-row"><button class="ms-player-btn" type="button">▶</button><span style="font-size:10px">no file attached</span></div>'}
          ${m?"":'<div class="ms-player-bar"><span style="width:0%"></span></div>'}
          <div style="font-size:10px">${s(e.songTitle)} — ${s(e.songArtist)}</div>
        </div>`,x=`<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${s(n.banner.title||e.displayName)}</div>
    </div>`,g=e.avatarUrl||T(n,0),b=`<div class="ms-pic" data-ms-part="profilePic">
      <img src="${s(g)}" alt="${s(e.displayName)}" />
    </div>`,v=n.layout.showContactBox?i("Contacting "+s(e.displayName.split(" ")[0]),`<table class="ms-contact">
          <tr><th>Handle</th><td>@${s(e.handle)}</td></tr>
          <tr><th>Mood</th><td>${s(e.moodEmoticon)} ${s(e.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,"contactBox"):"",w=`<div class="ms-column" style="flex:0 0 22%">${b}${h}${v}${l}</div>`,j=`<div class="ms-column" style="flex:1 1 auto;min-width:0">${a}</div>`,z=L(n.customHtml),E=z?i(`<span class="ms-heading${n.effects.glitterText?" ms-glitter":""}">My own HTML</span>`,`<div class="ms-custom-html">${z}</div>`,"customHtml"):"",P=n.layout.columns===1?`<div>${b}${h}${v}</div><div>${a}${l}</div>`:`<div style="display:flex;gap:8px;align-items:flex-start">${w}${j}</div>`;return`<div class="ms-profile" data-ms-part="background" style="position:relative">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${c}${f}
        ${x}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${s(e.displayName)}</div>
            <div style="font-size:10px">${s(e.mood)}</div>
          </div>
          ${P}
          ${E}
        </div>
      </div>
    </div>
  </div>`}const I=`
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Verdana, Geneva, Arial, sans-serif; font-size: 11px; background: #e5e5e5; }
  img { max-width: 100%; }
  .ms-column { min-width: 0; }
  .ms-box-header { display: flex; }
  .ms-player-audio { display: block; width: 100%; margin: 4px 0 2px; }
`;function Y(t,e,n=H,o={}){const a=o.interactive?`<script>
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
    <\/script>`:"",l=JSON.stringify(t??k()).replace(/</g,"\\u003c");return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Theme preview</title>
<style>${I}</style>
<style>${R}</style>
<style>${e}</style>
</head>
<body>
${_(t??k(),n)}
<script>window.__msSettings = ${l};<\/script>
${a}
</body>
</html>`}function O({settings:t,css:e,data:n,height:o=260,frameHeight:a=700,className:l,interactive:f=!1}){const c=$.useRef(null),[m,h]=$.useState(.4);$.useEffect(()=>{const g=c.current;if(!g)return;const b=()=>{const w=g.clientWidth||320;h(Math.max(.12,Math.min(1,w/1e3)))};if(b(),typeof ResizeObserver>"u")return;const v=new ResizeObserver(b);return v.observe(g),()=>v.disconnect()},[]);const x=Y(t??k(),e,n);return M.jsx("div",{ref:c,className:l,style:{height:o,overflow:"hidden",border:"1px solid var(--site-border, #6699cc)",background:"var(--site-surface-alt, #e5e5e5)",position:"relative"},children:M.jsx("iframe",{title:"Theme preview",sandbox:"",srcDoc:x,style:{width:1e3,height:a,border:"none",transform:`scale(${m})`,transformOrigin:"top left",pointerEvents:f?"auto":"none"}})})}export{O as T};
