import {
  SECTION_KEYS,
  sanitizeCustomHtml,
  defaultSettings,
  type ThemeSettings,
} from "@/convex/lib/themeCore";

export type SampleData = {
  displayName: string;
  handle: string;
  mood: string;
  moodEmoticon: string;
  location: string;
  age: number | null;
  bio: string;
  whoIdLikeToMeet: string;
  interests: string;
  favoriteMusic: string;
  favoriteMovies: string;
  favoriteTv: string;
  favoriteBooks: string;
  heroes: string;
  songTitle: string;
  songArtist: string;
  avatarUrl: string;
  friends: { name: string; avatarUrl: string }[];
  comments: { author: string; body: string }[];
};

export const SAMPLE_DATA: SampleData = {
  displayName: "Vesper Kane",
  handle: "xX_vampireheart_Xx",
  mood: "~*~ sample profile ~*~",
  moodEmoticon: ":(",
  location: "Salem, MA",
  age: 19,
  bio:
    "This is a sample profile so you can see the layout before you apply it.\n\nEverything here — the colours, the font, the borders, the background tiles — comes from the theme. Yours will show your own words, your top 8 and your comments instead.",
  whoIdLikeToMeet:
    "People who still burn CDs for their friends. People who know all the words to the second verse.",
  interests:
    "black eyeliner · concert posters · mix CDs · graveyards in the rain · the smell of a venue before doors",
  favoriteMusic: "My Chemical Romance, Taking Back Sunday, Brand New, Thursday",
  favoriteMovies: "The Crow, Donnie Darko, Edward Scissorhands",
  favoriteTv: "Buffy, The OC, whatever is on at 3am",
  favoriteBooks: "Perks of Being a Wallflower, Wuthering Heights",
  heroes: "my older cousin who took me to my first show",
  songTitle: "Helena",
  songArtist: "My Chemical Romance",
  avatarUrl: "",
  friends: [
    { name: "Nova Reyes", avatarUrl: "" },
    { name: "Juniper Ash", avatarUrl: "" },
    { name: "Sage Lin", avatarUrl: "" },
    { name: "Cleo Park", avatarUrl: "" },
    { name: "Riley Graves", avatarUrl: "" },
    { name: "Mara Vex", avatarUrl: "" },
    { name: "Ezra Vale", avatarUrl: "" },
    { name: "Devi Rao", avatarUrl: "" },
  ],
  comments: [
    { author: "Sage Lin", body: "the new layout is so good it's making me emotional." },
    { author: "Nova Reyes", body: "TOP 8 GIRLIE!! mall on saturday, wear the choker ok" },
    { author: "Ezra Vale", body: "left you a tag, it's the little bat one. you're welcome." },
  ],
};

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function lines(value: unknown): string {
  return escapeHtml(value).replace(/\n/g, "<br />");
}

function avatarTile(name: string, url: string, size: number) {
  if (url) {
    return `<img src="${escapeHtml(url)}" alt="${escapeHtml(name)}" style="width:${size}px;height:${size}px" />`;
  }
  const initials = name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .slice(0, 2)
    .join("");
  return `<div class="ms-top8-fallback" style="width:${size}px;height:${size}px">${escapeHtml(initials)}</div>`;
}

function box(title: string, body: string, part: string, hot?: string) {
  return `<div class="ms-box" data-ms-part="${part}">
    <div class="ms-box-header" data-ms-part="header">${escapeHtml(title)}${
      hot ? `<span style="font-weight:normal;font-size:10px">${escapeHtml(hot)}</span>` : ""
    }</div>
    <div class="ms-box-body">${body}</div>
  </div>`;
}

function sectionHtml(
  key: string,
  data: SampleData,
  settings: ThemeSettings,
): string {
  const heading = `ms-heading${settings.effects.glitterText ? " ms-glitter" : ""}`;
  switch (key) {
    case "aboutMe":
      return box(
        `<span class="${heading}">About me</span>`,
        `<div class="ms-quote">${lines(data.bio)}</div>`,
        "aboutMe",
      );
    case "whoIdLikeToMeet":
      return box(
        `<span class="${heading}">Who I'd like to meet</span>`,
        `<div class="ms-quote">${lines(data.whoIdLikeToMeet)}</div>`,
        "whoIdLikeToMeet",
      );
    case "details":
      return box(
        `<span class="${heading}">Details</span>`,
        `<table class="ms-contact">
          <tr><th>Mood</th><td>${escapeHtml(data.moodEmoticon)} ${escapeHtml(data.mood)}</td></tr>
          <tr><th>Location</th><td>${escapeHtml(data.location)}</td></tr>
          <tr><th>Age</th><td>${escapeHtml(data.age ?? "—")}</td></tr>
          <tr><th>Member since</th><td>2006</td></tr>
          <tr><th>Views</th><td>4,218</td></tr>
        </table>`,
        "details",
      );
    case "interests":
      return box(`<span class="${heading}">General interests</span>`, lines(data.interests), "interests");
    case "music":
      return box(`<span class="${heading}">Music</span>`, lines(data.favoriteMusic), "music");
    case "movies":
      return box(`<span class="${heading}">Movies</span>`, lines(data.favoriteMovies), "movies");
    case "tv":
      return box(`<span class="${heading}">Television</span>`, lines(data.favoriteTv), "tv");
    case "books":
      return box(`<span class="${heading}">Books</span>`, lines(data.favoriteBooks), "books");
    case "heroes":
      return box(`<span class="${heading}">Heroes</span>`, lines(data.heroes), "heroes");
    case "top8":
      return box(
        `<span class="${heading}">Top 8 friends</span>`,
        `<div class="ms-top8">${data.friends
          .slice(0, 8)
          .map(
            (friend) =>
              `<div class="ms-top8-item">${avatarTile(friend.name, friend.avatarUrl, 0)}<div>${escapeHtml(
                friend.name.split(" ")[0],
              )}</div></div>`,
          )
          .join("")}</div>`,
        "top8",
      );
    case "comments":
      return box(
        `<span class="${heading}">Comments</span>`,
        `<div>${data.comments
          .map(
            (comment) =>
              `<div class="ms-comment"><div style="flex:1"><b>${escapeHtml(
                comment.author,
              )}</b><br /><span>${escapeHtml(comment.body)}</span></div></div>`,
          )
          .join("")}</div>`,
        "comments",
      );
    case "testimonials":
      return box(
        `<span class="${heading}">Testimonials</span>`,
        `<div class="ms-comment"><div style="flex:1"><b>Cleo Park</b><br /><span class="ms-quote">the nicest person i know!! always lets me borrow her eyeliner ♡</span></div></div>`,
        "testimonials",
      );
    case "friends":
      return box(
        `<span class="${heading}">Friends (8)</span>`,
        `<div>${data.friends
          .map(
            (friend) =>
              `<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${avatarTile(
                friend.name,
                friend.avatarUrl,
                36,
              )}<span>${escapeHtml(friend.name)}</span></div>`,
          )
          .join("")}</div>`,
        "friends",
      );
    case "blog":
      return box(
        `<span class="${heading}">Blog</span>`,
        `<b>the show last night (a review in feelings)</b><br /><span>Got to the venue an hour early because I wanted to stand at the front…</span>`,
        "blog",
      );
    default:
      return "";
  }
}

export function sampleProfileBody(
  settings: ThemeSettings,
  data: SampleData,
): string {
  const s = settings;
  const order = s.layout.order?.length ? s.layout.order : [...SECTION_KEYS];
  const rightColumn = order
    .filter((key) => key !== "details" && key !== "interests")
    .map((key) => sectionHtml(key, data, settings))
    .join("");
  const interests = [
    sectionHtml("details", data, settings),
    sectionHtml("interests", data, settings),
    sectionHtml("music", data, settings),
    sectionHtml("movies", data, settings),
    sectionHtml("tv", data, settings),
    sectionHtml("books", data, settings),
    sectionHtml("heroes", data, settings),
  ].join("");

  const decorations = s.decorations
    .map((decoration) => {
      const rotation = `--ms-rot:${decoration.rotate}deg`;
      const animation =
        decoration.animation === "float"
          ? "ms-float 6s ease-in-out infinite"
          : decoration.animation === "spin"
            ? "ms-spin 12s linear infinite"
            : decoration.animation === "sparkle"
              ? "ms-sparkle 1.6s ease-in-out infinite"
              : "none";
      if (decoration.kind === "image") {
        return `<img class="ms-deco" src="${escapeHtml(decoration.value)}" alt="" style="left:${decoration.x}%;top:${decoration.y}%;width:${decoration.size}px;opacity:${decoration.opacity};${rotation};animation:${animation}" />`;
      }
      return `<span class="ms-deco" style="left:${decoration.x}%;top:${decoration.y}%;font-size:${decoration.size}px;opacity:${decoration.opacity};line-height:1;${rotation};animation:${animation}">${escapeHtml(
        decoration.value,
      )}</span>`;
    })
    .join("");

  const hearts = s.effects.fallingHearts
    ? `<div class="ms-falling-hearts">${Array.from({ length: 12 })
        .map(
          (_, index) =>
            `<span style="left:${(index * 8.4 + 3).toFixed(1)}%;animation-duration:${(
              7 + (index % 5)
            ).toFixed(1)}s;animation-delay:${(index * 0.7).toFixed(1)}s">♥</span>`,
        )
        .join("")}</div>`
    : "";

  const player =
    s.musicPlayer.skin === "hidden"
      ? ""
      : `<div class="ms-player" data-ms-part="musicPlayer">
          <div class="ms-player-row">
            <button class="ms-player-btn" type="button">▶</button>
            <b>${escapeHtml(s.musicPlayer.label || "My profile song")}</b>
            <span style="margin-left:auto;font-size:10px">2:41 / 3:34</span>
          </div>
          <div class="ms-player-row">
            <span style="font-size:10px">vol</span>
            <div class="ms-progress"><div class="ms-progress-fill" style="width:62%"></div></div>
          </div>
          <div style="font-size:10px">${escapeHtml(data.songTitle)} — ${escapeHtml(data.songArtist)}</div>
        </div>`;

  const banner = `<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${escapeHtml(s.banner.title || data.displayName)}</div>
    </div>`;

  const picture = `<div class="ms-pic" data-ms-part="profilePic">
      ${
        data.avatarUrl
          ? `<img src="${escapeHtml(data.avatarUrl)}" alt="${escapeHtml(data.displayName)}" />`
          : `<div class="ms-pic-fallback" style="width:100%;aspect-ratio:1/1;font-size:44px">${escapeHtml(
              data.displayName
                .split(/\s+/)
                .map((part) => part[0] ?? "")
                .join("")
                .slice(0, 2),
            )}</div>`
      }
    </div>`;

  const contact = s.layout.showContactBox
    ? box(
        "Contacting " + escapeHtml(data.displayName.split(" ")[0]),
        `<table class="ms-contact">
          <tr><th>Handle</th><td>@${escapeHtml(data.handle)}</td></tr>
          <tr><th>Mood</th><td>${escapeHtml(data.moodEmoticon)} ${escapeHtml(data.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,
        "contactBox",
      )
    : "";

  const leftColumn = `<div class="ms-column" style="flex:0 0 22%">${picture}${player}${contact}${interests}</div>`;
  const rightColumnHtml = `<div class="ms-column" style="flex:1 1 auto;min-width:0">${rightColumn}</div>`;

  const custom = sanitizeCustomHtml(s.customHtml);
  const customBox = custom
    ? box(
        `<span class="ms-heading${s.effects.glitterText ? " ms-glitter" : ""}">My own HTML</span>`,
        `<div class="ms-custom-html">${custom}</div>`,
        "customHtml",
      )
    : "";

  const columns =
    s.layout.columns === 1
      ? `<div>${picture}${player}${contact}</div><div>${rightColumn}${interests}</div>`
      : `<div style="display:flex;gap:8px;align-items:flex-start">${leftColumn}${rightColumnHtml}</div>`;

  return `<div class="ms-profile" data-ms-part="background">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${hearts}${decorations}
        ${banner}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${escapeHtml(data.displayName)}</div>
            <div style="font-size:10px">${escapeHtml(data.mood)}</div>
          </div>
          ${columns}
          ${customBox}
        </div>
      </div>
    </div>
  </div>`;
}

const BASE_FRAME_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Verdana, Geneva, Arial, sans-serif; font-size: 11px; background: #e5e5e5; }
  img { max-width: 100%; }
  .ms-column { min-width: 0; }
  .ms-box-header { display: flex; }
`;

export function sampleProfileHtml(
  settings: ThemeSettings,
  css: string,
  data: SampleData = SAMPLE_DATA,
  options: { interactive?: boolean } = {},
): string {
  const script = options.interactive
    ? `<script>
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
    </script>`
    : "";

  const settingsJson = JSON.stringify(settings ?? defaultSettings()).replace(
    /</g,
    "\\u003c",
  );

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Theme preview</title>
<style>${BASE_FRAME_CSS}</style>
<style>${css}</style>
</head>
<body>
${sampleProfileBody(settings ?? defaultSettings(), data)}
<script>window.__msSettings = ${settingsJson};</script>
${script}
</body>
</html>`;
}
