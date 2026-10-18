import{j as S}from"./framer-motion-ByQwLIql.js";import{d as k,S as P,c as B}from"./themeCore-isgqPW6n.js";import{r as w}from"./react-vendor-RnMf89dk.js";const R="/",j=`${R}sample/profile-song.wav`,H={displayName:"Vesper Kane",handle:"xX_vampireheart_Xx",mood:"~*~ sample profile ~*~",moodEmoticon:":(",location:"Salem, MA",age:19,bio:`This is a sample profile so you can see the layout before you apply it.

Everything here — the colours, the font, the borders, the background tiles — comes from the theme. Yours will show your own words, your top 8 and your comments instead.`,whoIdLikeToMeet:"People who still burn CDs for their friends. People who know all the words to the second verse.",interests:"black eyeliner · concert posters · mix CDs · graveyards in the rain · the smell of a venue before doors",favoriteMusic:"My Chemical Romance, Taking Back Sunday, Brand New, Thursday",favoriteMovies:"The Crow, Donnie Darko, Edward Scissorhands",favoriteTv:"Buffy, The OC, whatever is on at 3am",favoriteBooks:"Perks of Being a Wallflower, Wuthering Heights",heroes:"my older cousin who took me to my first show",songTitle:"Helena",songArtist:"My Chemical Romance",songUrl:j,avatarUrl:"",friends:[{name:"Nova Reyes",avatarUrl:""},{name:"Juniper Ash",avatarUrl:""},{name:"Sage Lin",avatarUrl:""},{name:"Cleo Park",avatarUrl:""},{name:"Riley Graves",avatarUrl:""},{name:"Mara Vex",avatarUrl:""},{name:"Ezra Vale",avatarUrl:""},{name:"Devi Rao",avatarUrl:""}],comments:[{author:"Sage Lin",body:"the new layout is so good it's making me emotional."},{author:"Nova Reyes",body:"TOP 8 GIRLIE!! mall on saturday, wear the choker ok"},{author:"Ezra Vale",body:"left you a tag, it's the little bat one. you're welcome."}]};function o(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function c(s){return o(s).replace(/\n/g,"<br />")}function g(s,e){if(typeof s=="string"){const t=s.trim();if(/^#[0-9a-f]{3,8}$/i.test(t)||/^rgba?\([0-9.,\s%]+\)$/i.test(t))return t}return e}const E=["","★","♥","✦","☠","☾"];function M(s,e=0){const t=g(s.colors?.headerFrom,"#003366"),a=g(s.colors?.headerTo,"#4a7fb5"),n=g(s.colors?.heading,"#001a33"),l=g(s.colors?.link,"#003399"),u=e%2===1,m=E[e%E.length],p=`ms-avatar-bg-${e}`,f=`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="${p}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${u?a:t}"/><stop offset="1" stop-color="${u?t:a}"/></linearGradient></defs><rect width="120" height="120" fill="url(#${p})"/><circle cx="60" cy="47" r="20" fill="${n}" opacity="0.85"/><path d="M22 108c4-26 72-26 76 0z" fill="${n}" opacity="0.85"/><circle cx="60" cy="60" r="54" fill="none" stroke="${l}" stroke-width="5"/>`+(m?`<text x="96" y="30" font-size="22" text-anchor="middle" fill="${l}">${m}</text>`:"")+"</svg>";return`data:image/svg+xml,${encodeURIComponent(f)}`}function C(s,e,t){if(e)return`<img src="${o(e)}" alt="${o(s)}" style="width:${t}px;height:${t}px" />`;const a=s.split(/\s+/).map(n=>n[0]??"").slice(0,2).join("");return`<div class="ms-top8-fallback" style="width:${t}px;height:${t}px">${o(a)}</div>`}function r(s,e,t,a){return`<div class="ms-box" data-ms-part="${t}">
    <div class="ms-box-header" data-ms-part="header">${o(s)}</div>
    <div class="ms-box-body">${e}</div>
  </div>`}function d(s,e,t){const a=`ms-heading${t.effects.glitterText?" ms-glitter":""}`;switch(s){case"aboutMe":return r(`<span class="${a}">About me</span>`,`<div class="ms-quote">${c(e.bio)}</div>`,"aboutMe");case"whoIdLikeToMeet":return r(`<span class="${a}">Who I'd like to meet</span>`,`<div class="ms-quote">${c(e.whoIdLikeToMeet)}</div>`,"whoIdLikeToMeet");case"details":return r(`<span class="${a}">Details</span>`,`<table class="ms-contact">
          <tr><th>Mood</th><td>${o(e.moodEmoticon)} ${o(e.mood)}</td></tr>
          <tr><th>Location</th><td>${o(e.location)}</td></tr>
          <tr><th>Age</th><td>${o(e.age??"—")}</td></tr>
          <tr><th>Member since</th><td>2006</td></tr>
          <tr><th>Views</th><td>4,218</td></tr>
        </table>`,"details");case"interests":return r(`<span class="${a}">General interests</span>`,c(e.interests),"interests");case"music":return r(`<span class="${a}">Music</span>`,c(e.favoriteMusic),"music");case"movies":return r(`<span class="${a}">Movies</span>`,c(e.favoriteMovies),"movies");case"tv":return r(`<span class="${a}">Television</span>`,c(e.favoriteTv),"tv");case"books":return r(`<span class="${a}">Books</span>`,c(e.favoriteBooks),"books");case"heroes":return r(`<span class="${a}">Heroes</span>`,c(e.heroes),"heroes");case"top8":return r(`<span class="${a}">Top 8 friends</span>`,`<div class="ms-top8">${e.friends.slice(0,8).map((n,l)=>`<div class="ms-top8-item">${C(n.name,n.avatarUrl||M(t,l+1),0)}<div>${o(n.name.split(" ")[0])}</div></div>`).join("")}</div>`,"top8");case"comments":return r(`<span class="${a}">Comments</span>`,`<div>${e.comments.map(n=>`<div class="ms-comment"><div style="flex:1"><b>${o(n.author)}</b><br /><span>${o(n.body)}</span></div></div>`).join("")}</div>`,"comments");case"testimonials":return r(`<span class="${a}">Testimonials</span>`,'<div class="ms-comment"><div style="flex:1"><b>Cleo Park</b><br /><span class="ms-quote">the nicest person i know!! always lets me borrow her eyeliner ♡</span></div></div>',"testimonials");case"friends":return r(`<span class="${a}">Friends (8)</span>`,`<div>${e.friends.map((n,l)=>`<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${C(n.name,n.avatarUrl||M(t,l%5+1),36)}<span>${o(n.name)}</span></div>`).join("")}</div>`,"friends");case"blog":return r(`<span class="${a}">Blog</span>`,"<b>the show last night (a review in feelings)</b><br /><span>Got to the venue an hour early because I wanted to stand at the front…</span>","blog");default:return""}}function z(s,e){const t=s,n=(t.layout.order?.length?t.layout.order:[...P]).filter(i=>i!=="details"&&i!=="interests").map(i=>d(i,e,s)).join(""),l=[d("details",e,s),d("interests",e,s),d("music",e,s),d("movies",e,s),d("tv",e,s),d("books",e,s),d("heroes",e,s)].join(""),u=t.decorations.map(i=>{const h=`--ms-rot:${i.rotate}deg`,A=i.animation==="float"?"ms-float 6s ease-in-out infinite":i.animation==="spin"?"ms-spin 12s linear infinite":i.animation==="sparkle"?"ms-sparkle 1.6s ease-in-out infinite":"none";return i.kind==="image"?`<img class="ms-deco" src="${o(i.value)}" alt="" style="left:${i.x}%;top:${i.y}%;width:${i.size}px;opacity:${i.opacity};${h};animation:${A}" />`:`<span class="ms-deco" style="left:${i.x}%;top:${i.y}%;font-size:${i.size}px;opacity:${i.opacity};line-height:1;${h};animation:${A}">${o(i.value)}</span>`}).join(""),m=t.effects.fallingHearts?`<div class="ms-falling-hearts">${Array.from({length:12}).map((i,h)=>`<span style="left:${(h*8.4+3).toFixed(1)}%;animation-duration:${(7+h%5).toFixed(1)}s;animation-delay:${(h*.7).toFixed(1)}s">♥</span>`).join("")}</div>`:"",p=t.musicPlayer.skin==="hidden"?"":`<div class="ms-player" data-ms-part="musicPlayer">
          <div class="ms-player-title"><b>${o(t.musicPlayer.label||"My profile song")}</b></div>
          ${e.songUrl?`<audio class="ms-player-audio" controls preload="none" src="${o(e.songUrl)}"></audio>`:'<div class="ms-player-row"><button class="ms-player-btn" type="button">▶</button><span style="font-size:10px">no file attached</span></div>'}
          <div style="font-size:10px">${o(e.songTitle)} — ${o(e.songArtist)}</div>
        </div>`,f=`<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${o(t.banner.title||e.displayName)}</div>
    </div>`,b=e.avatarUrl||M(t,0),v=`<div class="ms-pic" data-ms-part="profilePic">
      <img src="${o(b)}" alt="${o(e.displayName)}" />
    </div>`,$=t.layout.showContactBox?r("Contacting "+o(e.displayName.split(" ")[0]),`<table class="ms-contact">
          <tr><th>Handle</th><td>@${o(e.handle)}</td></tr>
          <tr><th>Mood</th><td>${o(e.moodEmoticon)} ${o(e.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,"contactBox"):"",y=`<div class="ms-column" style="flex:0 0 22%">${v}${p}${$}${l}</div>`,x=`<div class="ms-column" style="flex:1 1 auto;min-width:0">${n}</div>`,T=B(t.customHtml),U=T?r(`<span class="ms-heading${t.effects.glitterText?" ms-glitter":""}">My own HTML</span>`,`<div class="ms-custom-html">${T}</div>`,"customHtml"):"",L=t.layout.columns===1?`<div>${v}${p}${$}</div><div>${n}${l}</div>`:`<div style="display:flex;gap:8px;align-items:flex-start">${y}${x}</div>`;return`<div class="ms-profile" data-ms-part="background">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${m}${u}
        ${f}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${o(e.displayName)}</div>
            <div style="font-size:10px">${o(e.mood)}</div>
          </div>
          ${L}
          ${U}
        </div>
      </div>
    </div>
  </div>`}const N=`
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Verdana, Geneva, Arial, sans-serif; font-size: 11px; background: #e5e5e5; }
  img { max-width: 100%; }
  .ms-column { min-width: 0; }
  .ms-box-header { display: flex; }
  .ms-player-audio { display: block; width: 100%; margin: 4px 0 2px; }
`;function _(s,e,t=H,a={}){const n=a.interactive?`<script>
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
    <\/script>`:"",l=JSON.stringify(s??k()).replace(/</g,"\\u003c");return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Theme preview</title>
<style>${N}</style>
<style>${e}</style>
</head>
<body>
${z(s??k(),t)}
<script>window.__msSettings = ${l};<\/script>
${n}
</body>
</html>`}function O({settings:s,css:e,data:t,height:a=260,frameHeight:n=700,className:l,interactive:u=!1}){const m=w.useRef(null),[p,f]=w.useState(.4);w.useEffect(()=>{const v=m.current;if(!v)return;const $=()=>{const x=v.clientWidth||320;f(Math.max(.12,Math.min(1,x/1e3)))};if($(),typeof ResizeObserver>"u")return;const y=new ResizeObserver($);return y.observe(v),()=>y.disconnect()},[]);const b=_(s??k(),e,t);return S.jsx("div",{ref:m,className:l,style:{height:a,overflow:"hidden",border:"1px solid #6699cc",background:"#e5e5e5",position:"relative"},children:S.jsx("iframe",{title:"Theme preview",sandbox:"",srcDoc:b,style:{width:1e3,height:n,border:"none",transform:`scale(${p})`,transformOrigin:"top left",pointerEvents:u?"auto":"none"}})})}export{O as T};
