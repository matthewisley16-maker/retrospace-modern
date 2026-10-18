import{j as S}from"./framer-motion-ByQwLIql.js";import{d as A,S as P,c as U}from"./themeCore-Bw-f6e6U.js";import{r as T}from"./react-vendor-RnMf89dk.js";const I=`/**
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
`,W="/",Y=`${W}sample/profile-song.wav`,F={displayName:"Vesper Kane",handle:"xX_vampireheart_Xx",mood:"~*~ sample profile ~*~",moodEmoticon:":(",location:"Salem, MA",age:19,bio:`This is a sample profile so you can see the layout before you apply it.

Everything here — the colours, the font, the borders, the background tiles — comes from the theme. Yours will show your own words, your top 8 and your comments instead.`,whoIdLikeToMeet:"People who still burn CDs for their friends. People who know all the words to the second verse.",interests:"black eyeliner · concert posters · mix CDs · graveyards in the rain · the smell of a venue before doors",favoriteMusic:"My Chemical Romance, Taking Back Sunday, Brand New, Thursday",favoriteMovies:"The Crow, Donnie Darko, Edward Scissorhands",favoriteTv:"Buffy, The OC, whatever is on at 3am",favoriteBooks:"Perks of Being a Wallflower, Wuthering Heights",heroes:"my older cousin who took me to my first show",songTitle:"Helena",songArtist:"My Chemical Romance",songUrl:Y,avatarUrl:"",friends:[{name:"Nova Reyes",avatarUrl:""},{name:"Juniper Ash",avatarUrl:""},{name:"Sage Lin",avatarUrl:""},{name:"Cleo Park",avatarUrl:""},{name:"Riley Graves",avatarUrl:""},{name:"Mara Vex",avatarUrl:""},{name:"Ezra Vale",avatarUrl:""},{name:"Devi Rao",avatarUrl:""}],comments:[{author:"Sage Lin",body:"the new layout is so good it's making me emotional."},{author:"Nova Reyes",body:"TOP 8 GIRLIE!! mall on saturday, wear the choker ok"},{author:"Ezra Vale",body:"left you a tag, it's the little bat one. you're welcome."}]};function o(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function f(t){return o(t).replace(/\n/g,"<br />")}function k(t,e){if(typeof t=="string"){const n=t.trim();if(/^#[0-9a-f]{3,8}$/i.test(n)||/^rgba?\([0-9.,\s%]+\)$/i.test(n))return n}return e}const j=["","★","♥","✦","☠","☾"],H=["details","interests","music","movies","tv","books","heroes"];function C(t,e=0){const n=k(t.colors?.headerFrom,"#003366"),s=k(t.colors?.headerTo,"#4a7fb5"),i=k(t.colors?.heading,"#001a33"),r=k(t.colors?.link,"#003399"),d=e%2===1,p=j[e%j.length],c=`ms-avatar-bg-${e}`,m=`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="${c}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d?s:n}"/><stop offset="1" stop-color="${d?n:s}"/></linearGradient></defs><rect width="120" height="120" fill="url(#${c})"/><circle cx="60" cy="47" r="20" fill="${i}" opacity="0.85"/><path d="M22 108c4-26 72-26 76 0z" fill="${i}" opacity="0.85"/><circle cx="60" cy="60" r="54" fill="none" stroke="${r}" stroke-width="5"/>`+(p?`<text x="96" y="30" font-size="22" text-anchor="middle" fill="${r}">${p}</text>`:"")+"</svg>";return`data:image/svg+xml,${encodeURIComponent(m)}`}function N(t,e,n){if(e)return`<img src="${o(e)}" alt="${o(t)}" style="width:${n}px;height:${n}px" />`;const s=t.split(/\s+/).map(i=>i[0]??"").slice(0,2).join("");return`<div class="ms-top8-fallback" style="width:${n}px;height:${n}px">${o(s)}</div>`}function l(t,e,n,s){return`<div class="ms-box" data-ms-part="${n}">
    <div class="ms-box-header" data-ms-part="header">${o(t)}</div>
    <div class="ms-box-body">${e}</div>
  </div>`}function _(t,e,n){const s=`ms-heading${n.effects.glitterText?" ms-glitter":""}`;switch(t){case"aboutMe":return l(`<span class="${s}">About me</span>`,`<div class="ms-quote">${f(e.bio)}</div>`,"aboutMe");case"whoIdLikeToMeet":return l(`<span class="${s}">Who I'd like to meet</span>`,`<div class="ms-quote">${f(e.whoIdLikeToMeet)}</div>`,"whoIdLikeToMeet");case"details":return l(`<span class="${s}">Details</span>`,`<table class="ms-contact">
          <tr><th>Mood</th><td>${o(e.moodEmoticon)} ${o(e.mood)}</td></tr>
          <tr><th>Location</th><td>${o(e.location)}</td></tr>
          <tr><th>Age</th><td>${o(e.age??"—")}</td></tr>
          <tr><th>Member since</th><td>2006</td></tr>
          <tr><th>Views</th><td>4,218</td></tr>
        </table>`,"details");case"interests":return l(`<span class="${s}">General interests</span>`,f(e.interests),"interests");case"music":return l(`<span class="${s}">Music</span>`,f(e.favoriteMusic),"music");case"movies":return l(`<span class="${s}">Movies</span>`,f(e.favoriteMovies),"movies");case"tv":return l(`<span class="${s}">Television</span>`,f(e.favoriteTv),"tv");case"books":return l(`<span class="${s}">Books</span>`,f(e.favoriteBooks),"books");case"heroes":return l(`<span class="${s}">Heroes</span>`,f(e.heroes),"heroes");case"top8":return l(`<span class="${s}">Top 8 friends</span>`,`<div class="ms-top8">${e.friends.slice(0,8).map((i,r)=>`<div class="ms-top8-item">${N(i.name,i.avatarUrl||C(n,r+1),0)}<div>${o(i.name.split(" ")[0])}</div></div>`).join("")}</div>`,"top8");case"comments":return l(`<span class="${s}">Comments</span>`,`<div>${e.comments.map(i=>`<div class="ms-comment"><div style="flex:1"><b>${o(i.author)}</b><br /><span>${o(i.body)}</span></div></div>`).join("")}</div>`,"comments");case"testimonials":return l(`<span class="${s}">Testimonials</span>`,'<div class="ms-comment"><div style="flex:1"><b>Cleo Park</b><br /><span class="ms-quote">the nicest person i know!! always lets me borrow her eyeliner ♡</span></div></div>',"testimonials");case"friends":return l(`<span class="${s}">Friends (8)</span>`,`<div>${e.friends.map((i,r)=>`<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${N(i.name,i.avatarUrl||C(n,r%5+1),36)}<span>${o(i.name)}</span></div>`).join("")}</div>`,"friends");case"blog":return l(`<span class="${s}">Blog</span>`,"<b>the show last night (a review in feelings)</b><br /><span>Got to the venue an hour early because I wanted to stand at the front…</span>","blog");default:return""}}function G(t,e){const n=t,s=(n.layout.order?.length?n.layout.order:[...P]).filter(a=>P.includes(a)),r=s.filter(a=>H.includes(a)).map(a=>_(a,e,t)).join(""),d=s.filter(a=>!H.includes(a)).map(a=>_(a,e,t)).join(""),p=n.decorations.map(a=>{const b=`--ms-rot:${a.rotate}deg`,E=a.animation==="float"?"ms-float 6s ease-in-out infinite":a.animation==="spin"?"ms-spin 12s linear infinite":a.animation==="sparkle"?"ms-sparkle 1.6s ease-in-out infinite":"none";return a.kind==="image"?`<img class="ms-deco" src="${o(a.value)}" alt="" style="left:${a.x}%;top:${a.y}%;width:${a.size}px;opacity:${a.opacity};${b};animation:${E}" />`:`<span class="ms-deco" style="left:${a.x}%;top:${a.y}%;font-size:${a.size}px;opacity:${a.opacity};line-height:1;${b};animation:${E}">${o(a.value)}</span>`}).join(""),c=n.effects.fallingHearts?`<div class="ms-falling-hearts">${Array.from({length:12}).map((a,b)=>`<span style="left:${(b*8.4+3).toFixed(1)}%;animation-duration:${(7+b%5).toFixed(1)}s;animation-delay:${(b*.7).toFixed(1)}s">♥</span>`).join("")}</div>`:"",m=n.musicPlayer.controls!==!1,h=n.musicPlayer.skin==="hidden"?"":`<div class="ms-player" data-ms-part="musicPlayer">
          <div class="ms-player-title"><b>${o(n.musicPlayer.label||"My profile song")}</b></div>
          ${e.songUrl?`<audio class="ms-player-audio"${m?" controls":""} preload="none" src="${o(e.songUrl)}"></audio>`:'<div class="ms-player-row"><button class="ms-player-btn" type="button">▶</button><span style="font-size:10px">no file attached</span></div>'}
          ${m?"":'<div class="ms-player-bar"><span style="width:0%"></span></div>'}
          <div style="font-size:10px">${o(e.songTitle)} — ${o(e.songArtist)}</div>
        </div>`,z=`<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${o(n.banner.title||e.displayName)}</div>
    </div>`,M=e.avatarUrl||C(n,0),w=`<div class="ms-pic" data-ms-part="profilePic">
      <img src="${o(M)}" alt="${o(e.displayName)}" />
    </div>`,g=n.layout.showContactBox?l("Contacting "+o(e.displayName.split(" ")[0]),`<table class="ms-contact">
          <tr><th>Handle</th><td>@${o(e.handle)}</td></tr>
          <tr><th>Mood</th><td>${o(e.moodEmoticon)} ${o(e.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,"contactBox"):"",$=n.musicPlayer.position==="top"?h:"",u=n.musicPlayer.position==="left"?h:"",v=n.musicPlayer.position==="right"?h:"",x=U(n.customHtml),B=x?l(`<span class="ms-heading${n.effects.glitterText?" ms-glitter":""}">My own HTML</span>`,`<div class="ms-custom-html">${x}</div>`,"customHtml"):"",R=n.layout.columns===1?`<div style="margin-bottom:8px">${w}${u}${g}</div><div>${d}${r}${v}</div>`:`<div style="display:flex;gap:8px;align-items:flex-start"><div class="ms-column" style="flex:0 0 24%;min-width:170px">${w}${u}${g}${r}</div><div class="ms-column" style="flex:1 1 auto;min-width:0">${d}${v}</div></div>`;return`<div class="ms-profile" data-ms-part="background" style="position:relative">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${c}${p}
        ${z}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${o(e.displayName)}</div>
            <div style="font-size:10px">${o(e.mood)}</div>
          </div>
          ${$?`<div style="margin-bottom:8px">${$}</div>`:""}
          ${R}
          ${B}
        </div>
      </div>
    </div>
  </div>`}const D=`
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Verdana, Geneva, Arial, sans-serif; font-size: 11px; background: #e5e5e5; }
  img { max-width: 100%; }
  .ms-column { min-width: 0; }
  .ms-box-header { display: flex; }
  .ms-player-audio { display: block; width: 100%; margin: 4px 0 2px; }
`;function V(t,e,n=F,s={}){const i=s.interactive?`<script>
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
    <\/script>`:"",r=JSON.stringify(t??A()).replace(/</g,"\\u003c");return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Theme preview</title>
<style>${D}</style>
<style>${I}</style>
<style>${e}</style>
</head>
<body>
${G(t??A(),n)}
<script>window.__msSettings = ${r};<\/script>
${i}
</body>
</html>`}const L=1e3,O=44,K=112,q=56;function y(t,e,n){return Number.isFinite(t)?Math.max(e,Math.min(n,t)):e}function X(t){const e=Math.max(160,t.boxWidth||320),n=Math.max(40,t.boxHeight),s=y(e/L,.12,1),i=n/s,r=y(t.bannerHeight,40,400),d=y(t.pictureSize,80,320),p=t.playerVisible?K:0,c=O+d+p,m=Math.min(r,y(i-c,q,r)),h=y(r+c-i,0,Math.max(0,r-m));return{scale:s,offset:h,visiblePx:i,pageHeight:Math.max(t.pageHeight,Math.ceil(h+i)+8)}}function ee({settings:t,css:e,data:n,height:s=260,frameHeight:i=700,className:r,interactive:d=!1}){const p=T.useRef(null),c=t??A(),m=c.banner?.height??120,h=c.profilePic?.size??170,z=c.musicPlayer?.skin!=="hidden",[M,w]=T.useState(320);T.useEffect(()=>{const u=p.current;if(!u)return;const v=()=>w(u.clientWidth||320);if(v(),typeof ResizeObserver>"u")return;const x=new ResizeObserver(v);return x.observe(u),()=>x.disconnect()},[]);const g=X({boxWidth:M,boxHeight:s,bannerHeight:m,pictureSize:h,playerVisible:z,pageHeight:i}),$=V(c,e,n);return S.jsx("div",{ref:p,className:r,style:{height:s,width:"100%",maxWidth:"100%",minWidth:0,boxSizing:"border-box",overflow:"hidden",contain:"layout paint",border:"1px solid var(--site-border, #6699cc)",background:"var(--site-surface-alt, #e5e5e5)",position:"relative"},children:S.jsx("iframe",{title:"Theme preview",sandbox:"",srcDoc:$,style:{position:"absolute",top:0,left:0,width:L,height:g.pageHeight,maxWidth:"none",border:"none",transform:`translateY(${-g.offset*g.scale}px) scale(${g.scale})`,transformOrigin:"top left",pointerEvents:d?"auto":"none"}})})}export{ee as T};
