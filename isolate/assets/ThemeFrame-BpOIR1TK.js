import{j as M}from"./framer-motion-ByQwLIql.js";import{d as w,a as S,c as C}from"./themeCore-C2vB0Gyu.js";import{r as b}from"./react-vendor-RnMf89dk.js";const j={displayName:"Vesper Kane",handle:"xX_vampireheart_Xx",mood:"~*~ sample profile ~*~",moodEmoticon:":(",location:"Salem, MA",age:19,bio:`This is a sample profile so you can see the layout before you apply it.

Everything here — the colours, the font, the borders, the background tiles — comes from the theme. Yours will show your own words, your top 8 and your comments instead.`,whoIdLikeToMeet:"People who still burn CDs for their friends. People who know all the words to the second verse.",interests:"black eyeliner · concert posters · mix CDs · graveyards in the rain · the smell of a venue before doors",favoriteMusic:"My Chemical Romance, Taking Back Sunday, Brand New, Thursday",favoriteMovies:"The Crow, Donnie Darko, Edward Scissorhands",favoriteTv:"Buffy, The OC, whatever is on at 3am",favoriteBooks:"Perks of Being a Wallflower, Wuthering Heights",heroes:"my older cousin who took me to my first show",songTitle:"Helena",songArtist:"My Chemical Romance",avatarUrl:"",friends:[{name:"Nova Reyes",avatarUrl:""},{name:"Juniper Ash",avatarUrl:""},{name:"Sage Lin",avatarUrl:""},{name:"Cleo Park",avatarUrl:""},{name:"Riley Graves",avatarUrl:""},{name:"Mara Vex",avatarUrl:""},{name:"Ezra Vale",avatarUrl:""},{name:"Devi Rao",avatarUrl:""}],comments:[{author:"Sage Lin",body:"the new layout is so good it's making me emotional."},{author:"Nova Reyes",body:"TOP 8 GIRLIE!! mall on saturday, wear the choker ok"},{author:"Ezra Vale",body:"left you a tag, it's the little bat one. you're welcome."}]};function t(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function l(s){return t(s).replace(/\n/g,"<br />")}function T(s,e,a){if(e)return`<img src="${t(e)}" alt="${t(s)}" style="width:${a}px;height:${a}px" />`;const i=s.split(/\s+/).map(o=>o[0]??"").slice(0,2).join("");return`<div class="ms-top8-fallback" style="width:${a}px;height:${a}px">${t(i)}</div>`}function r(s,e,a,i){return`<div class="ms-box" data-ms-part="${a}">
    <div class="ms-box-header" data-ms-part="header">${t(s)}</div>
    <div class="ms-box-body">${e}</div>
  </div>`}function d(s,e,a){const i=`ms-heading${a.effects.glitterText?" ms-glitter":""}`;switch(s){case"aboutMe":return r(`<span class="${i}">About me</span>`,`<div class="ms-quote">${l(e.bio)}</div>`,"aboutMe");case"whoIdLikeToMeet":return r(`<span class="${i}">Who I'd like to meet</span>`,`<div class="ms-quote">${l(e.whoIdLikeToMeet)}</div>`,"whoIdLikeToMeet");case"details":return r(`<span class="${i}">Details</span>`,`<table class="ms-contact">
          <tr><th>Mood</th><td>${t(e.moodEmoticon)} ${t(e.mood)}</td></tr>
          <tr><th>Location</th><td>${t(e.location)}</td></tr>
          <tr><th>Age</th><td>${t(e.age??"—")}</td></tr>
          <tr><th>Member since</th><td>2006</td></tr>
          <tr><th>Views</th><td>4,218</td></tr>
        </table>`,"details");case"interests":return r(`<span class="${i}">General interests</span>`,l(e.interests),"interests");case"music":return r(`<span class="${i}">Music</span>`,l(e.favoriteMusic),"music");case"movies":return r(`<span class="${i}">Movies</span>`,l(e.favoriteMovies),"movies");case"tv":return r(`<span class="${i}">Television</span>`,l(e.favoriteTv),"tv");case"books":return r(`<span class="${i}">Books</span>`,l(e.favoriteBooks),"books");case"heroes":return r(`<span class="${i}">Heroes</span>`,l(e.heroes),"heroes");case"top8":return r(`<span class="${i}">Top 8 friends</span>`,`<div class="ms-top8">${e.friends.slice(0,8).map(o=>`<div class="ms-top8-item">${T(o.name,o.avatarUrl,0)}<div>${t(o.name.split(" ")[0])}</div></div>`).join("")}</div>`,"top8");case"comments":return r(`<span class="${i}">Comments</span>`,`<div>${e.comments.map(o=>`<div class="ms-comment"><div style="flex:1"><b>${t(o.author)}</b><br /><span>${t(o.body)}</span></div></div>`).join("")}</div>`,"comments");case"testimonials":return r(`<span class="${i}">Testimonials</span>`,'<div class="ms-comment"><div style="flex:1"><b>Cleo Park</b><br /><span class="ms-quote">the nicest person i know!! always lets me borrow her eyeliner ♡</span></div></div>',"testimonials");case"friends":return r(`<span class="${i}">Friends (8)</span>`,`<div>${e.friends.map(o=>`<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${T(o.name,o.avatarUrl,36)}<span>${t(o.name)}</span></div>`).join("")}</div>`,"friends");case"blog":return r(`<span class="${i}">Blog</span>`,"<b>the show last night (a review in feelings)</b><br /><span>Got to the venue an hour early because I wanted to stand at the front…</span>","blog");default:return""}}function z(s,e){const a=s,o=(a.layout.order?.length?a.layout.order:[...S]).filter(n=>n!=="details"&&n!=="interests").map(n=>d(n,e,s)).join(""),m=[d("details",e,s),d("interests",e,s),d("music",e,s),d("movies",e,s),d("tv",e,s),d("books",e,s),d("heroes",e,s)].join(""),u=a.decorations.map(n=>{const p=`--ms-rot:${n.rotate}deg`,k=n.animation==="float"?"ms-float 6s ease-in-out infinite":n.animation==="spin"?"ms-spin 12s linear infinite":n.animation==="sparkle"?"ms-sparkle 1.6s ease-in-out infinite":"none";return n.kind==="image"?`<img class="ms-deco" src="${t(n.value)}" alt="" style="left:${n.x}%;top:${n.y}%;width:${n.size}px;opacity:${n.opacity};${p};animation:${k}" />`:`<span class="ms-deco" style="left:${n.x}%;top:${n.y}%;font-size:${n.size}px;opacity:${n.opacity};line-height:1;${p};animation:${k}">${t(n.value)}</span>`}).join(""),y=a.effects.fallingHearts?`<div class="ms-falling-hearts">${Array.from({length:12}).map((n,p)=>`<span style="left:${(p*8.4+3).toFixed(1)}%;animation-duration:${(7+p%5).toFixed(1)}s;animation-delay:${(p*.7).toFixed(1)}s">♥</span>`).join("")}</div>`:"",h=a.musicPlayer.skin==="hidden"?"":`<div class="ms-player" data-ms-part="musicPlayer">
          <div class="ms-player-row">
            <button class="ms-player-btn" type="button">▶</button>
            <b>${t(a.musicPlayer.label||"My profile song")}</b>
            <span style="margin-left:auto;font-size:10px">2:41 / 3:34</span>
          </div>
          <div class="ms-player-row">
            <span style="font-size:10px">vol</span>
            <div class="ms-progress"><div class="ms-progress-fill" style="width:62%"></div></div>
          </div>
          <div style="font-size:10px">${t(e.songTitle)} — ${t(e.songArtist)}</div>
        </div>`,$=`<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${t(a.banner.title||e.displayName)}</div>
    </div>`,c=`<div class="ms-pic" data-ms-part="profilePic">
      ${e.avatarUrl?`<img src="${t(e.avatarUrl)}" alt="${t(e.displayName)}" />`:`<div class="ms-pic-fallback" style="width:100%;aspect-ratio:1/1;font-size:44px">${t(e.displayName.split(/\s+/).map(n=>n[0]??"").join("").slice(0,2))}</div>`}
    </div>`,v=a.layout.showContactBox?r("Contacting "+t(e.displayName.split(" ")[0]),`<table class="ms-contact">
          <tr><th>Handle</th><td>@${t(e.handle)}</td></tr>
          <tr><th>Mood</th><td>${t(e.moodEmoticon)} ${t(e.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,"contactBox"):"",f=`<div class="ms-column" style="flex:0 0 22%">${c}${h}${v}${m}</div>`,g=`<div class="ms-column" style="flex:1 1 auto;min-width:0">${o}</div>`,x=C(a.customHtml),A=x?r(`<span class="ms-heading${a.effects.glitterText?" ms-glitter":""}">My own HTML</span>`,`<div class="ms-custom-html">${x}</div>`,"customHtml"):"",E=a.layout.columns===1?`<div>${c}${h}${v}</div><div>${o}${m}</div>`:`<div style="display:flex;gap:8px;align-items:flex-start">${f}${g}</div>`;return`<div class="ms-profile" data-ms-part="background">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${y}${u}
        ${$}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${t(e.displayName)}</div>
            <div style="font-size:10px">${t(e.mood)}</div>
          </div>
          ${E}
          ${A}
        </div>
      </div>
    </div>
  </div>`}const B=`
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Verdana, Geneva, Arial, sans-serif; font-size: 11px; background: #e5e5e5; }
  img { max-width: 100%; }
  .ms-column { min-width: 0; }
  .ms-box-header { display: flex; }
`;function H(s,e,a=j,i={}){const o=i.interactive?`<script>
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
    <\/script>`:"",m=JSON.stringify(s??w()).replace(/</g,"\\u003c");return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Theme preview</title>
<style>${B}</style>
<style>${e}</style>
</head>
<body>
${z(s??w(),a)}
<script>window.__msSettings = ${m};<\/script>
${o}
</body>
</html>`}function U({settings:s,css:e,data:a,height:i=260,frameHeight:o=700,className:m}){const u=b.useRef(null),[y,h]=b.useState(.4);b.useEffect(()=>{const c=u.current;if(!c)return;const v=()=>{const g=c.clientWidth||320;h(Math.max(.12,Math.min(1,g/1e3)))};if(v(),typeof ResizeObserver>"u")return;const f=new ResizeObserver(v);return f.observe(c),()=>f.disconnect()},[]);const $=H(s??w(),e,a);return M.jsx("div",{ref:u,className:m,style:{height:i,overflow:"hidden",border:"1px solid #6699cc",background:"#e5e5e5",position:"relative"},children:M.jsx("iframe",{title:"Theme preview",sandbox:"",srcDoc:$,style:{width:1e3,height:o,border:"none",transform:`scale(${y})`,transformOrigin:"top left",pointerEvents:"none"}})})}export{U as T};
