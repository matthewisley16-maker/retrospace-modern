import {
  SECTION_KEYS,
  hasHtmlMarkup,
  sanitizeCustomHtml,
  sanitizeProfileText,
  defaultSettings,
  type ThemeSettings,
} from "@/convex/lib/themeCore";
// The profile's structural CSS as text: a sandboxed preview iframe cannot see
// the app's stylesheet, so the same file the real pages load is handed to the
// frame as well. One source of truth, so a preview cannot drift from the page.
import profileFrameCss from "@/styles/profileFrame.css?raw";
import { pixelDecorFor } from "@/lib/pixelDecor";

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
  /** the sample track the preview player really plays */
  songUrl: string;
  avatarUrl: string;
  friends: { name: string; avatarUrl: string }[];
  comments: { author: string; body: string }[];
};

const assetBase = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";

/** The bundled clip the sample preview plays when a visitor presses play. */
export const SAMPLE_SONG_URL = `${assetBase}sample/profile-song.wav`;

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
  songUrl: SAMPLE_SONG_URL,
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

/**
 * Profile prose in a preview: plain text keeps its line breaks, and text that
 * contains supported HTML is scrubbed and painted as real markup — the very
 * same rule the published page uses through <RichText>.
 */
function richText(value: unknown): string {
  const text = typeof value === "string" ? value : "";
  if (!hasHtmlMarkup(text)) return lines(text);
  return `<div class="ms-rich-text">${sanitizeProfileText(text)}</div>`;
}

/** Only real colour syntax reaches the SVG, so a strange value cannot break out. */
function safePaint(value: unknown, fallback: string): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^#[0-9a-f]{3,8}$/i.test(trimmed)) return trimmed;
    if (/^rgba?\([0-9.,\s%]+\)$/i.test(trimmed)) return trimmed;
  }
  return fallback;
}

const AVATAR_GLYPHS = ["", "★", "♥", "✦", "☠", "☾"];

/** Sections that live in the left column (mirrors ProfileBoard's split). */
const LEFT_SECTION_KEYS: readonly string[] = [
  "details",
  "interests",
  "music",
  "movies",
  "tv",
  "books",
  "heroes",
];

/**
 * A profile picture that belongs to the layout: a silhouette painted in the
 * theme's own header and link colours. A preview always shows a face, and the
 * face changes with the theme being previewed.
 */
export function themedAvatar(settings: ThemeSettings, variant = 0): string {
  const from = safePaint(settings.colors?.headerFrom, "#003366");
  const to = safePaint(settings.colors?.headerTo, "#4a7fb5");
  const ink = safePaint(settings.colors?.heading, "#001a33");
  const accent = safePaint(settings.colors?.link, "#003399");
  const flip = variant % 2 === 1;
  const glyph = AVATAR_GLYPHS[variant % AVATAR_GLYPHS.length];
  const gradientId = `ms-avatar-bg-${variant}`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">` +
    `<defs><linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${flip ? to : from}"/>` +
    `<stop offset="1" stop-color="${flip ? from : to}"/>` +
    `</linearGradient></defs>` +
    `<rect width="120" height="120" fill="url(#${gradientId})"/>` +
    `<circle cx="60" cy="47" r="20" fill="${ink}" opacity="0.85"/>` +
    `<path d="M22 108c4-26 72-26 76 0z" fill="${ink}" opacity="0.85"/>` +
    `<circle cx="60" cy="60" r="54" fill="none" stroke="${accent}" stroke-width="5"/>` +
    (glyph
      ? `<text x="96" y="30" font-size="22" text-anchor="middle" fill="${accent}">${glyph}</text>`
      : "") +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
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

/**
 * A panel of the sample profile.
 *
 * `title` is markup, not text: every caller passes the heading span it wants
 * (escaping any member text itself first). Escaping it here as well was what
 * turned every preview heading into visible code — "<span class="ms-heading">
 * About me</span>" printed literally on the page, and with it every theme
 * preview in the editor, the gallery and the home page cards.
 */
function box(title: string, body: string, part: string, hot?: string) {
  return `<div class="ms-box" id="ms-${part}" data-ms-part="${part}">
    <div class="ms-box-header" data-ms-part="header">${title}${
      hot ? `<span style="font-weight:normal;font-size:10px">${escapeHtml(hot)}</span>` : ""
    }</div>
    <div class="ms-box-body">${body}</div>
  </div>`;
}

/**
 * Applies a member's saved box size to a rendered panel. The public board and
 * this preview therefore agree on the layout the member dragged, down to the
 * pixel, instead of a preview showing theme defaults for a resized page.
 */
function withBoxSize(html: string, settings: ThemeSettings, key: string): string {
  const size = settings.layout.sizes?.[key];
  if (!size) return html;
  const parts: string[] = ["max-width:100%"];
  if (size.width !== undefined) parts.push(`width:${size.width}px`);
  if (size.height !== undefined) parts.push(`height:${size.height}px`);
  return html.replace(
    `<div class="ms-box" id="ms-${key}"`,
    `<div class="ms-box ms-box-sized" id="ms-${key}" style="${parts.join(";")}"`,
  );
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
        hasHtmlMarkup(data.bio)
          ? richText(data.bio)
          : `<div class="ms-quote">${lines(data.bio)}</div>`,
        "aboutMe",
      );
    case "whoIdLikeToMeet":
      return box(
        `<span class="${heading}">Who I'd like to meet</span>`,
        hasHtmlMarkup(data.whoIdLikeToMeet)
          ? richText(data.whoIdLikeToMeet)
          : `<div class="ms-quote">${lines(data.whoIdLikeToMeet)}</div>`,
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
      return box(
        `<span class="${heading}">General interests</span>`,
        richText(data.interests),
        "interests",
      );
    case "music":
      return box(`<span class="${heading}">Music</span>`, richText(data.favoriteMusic), "music");
    case "movies":
      return box(`<span class="${heading}">Movies</span>`, richText(data.favoriteMovies), "movies");
    case "tv":
      return box(`<span class="${heading}">Television</span>`, richText(data.favoriteTv), "tv");
    case "books":
      return box(`<span class="${heading}">Books</span>`, richText(data.favoriteBooks), "books");
    case "heroes":
      return box(`<span class="${heading}">Heroes</span>`, richText(data.heroes), "heroes");
    case "top8":
      return box(
        `<span class="${heading}">Top 8 friends</span>`,
        `<div class="ms-top8">${data.friends
          .slice(0, 8)
          .map(
            (friend, index) =>
              `<div class="ms-top8-item">${avatarTile(
                friend.name,
                friend.avatarUrl || themedAvatar(settings, index + 1),
                0,
              )}<div>${escapeHtml(friend.name.split(" ")[0])}</div></div>`,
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
            (friend, index) =>
              `<div style="display:flex;gap:6px;align-items:center;margin-bottom:3px">${avatarTile(
                friend.name,
                friend.avatarUrl || themedAvatar(settings, (index % 5) + 1),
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
  // the same split the real profile board uses (ProfileBoard.tsx): which side a
  // section sits on is fixed, and the member's saved order sets the sequence
  // inside that column. A preview that drew its own split showed a different
  // page from the one that would be installed.
  const order = (
    s.layout.order?.length ? s.layout.order : [...SECTION_KEYS]
  ).filter((key) => (SECTION_KEYS as readonly string[]).includes(key));
  const leftKeys = order.filter((key) => LEFT_SECTION_KEYS.includes(key as never));
  const leftBoxes = leftKeys
    .map((key) => withBoxSize(sectionHtml(key, data, settings), settings, key))
    .join("");
  const rightBoxes = order
    .filter((key) => !LEFT_SECTION_KEYS.includes(key as never))
    .map((key) => withBoxSize(sectionHtml(key, data, settings), settings, key))
    .join("");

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
      // the decoration is pixel art: same drawing on every machine, and the
      // emoji older themes were saved with resolve to their sprite as well
      const art = pixelDecorFor(decoration.value);
      if (art) {
        return `<img class="ms-deco ms-deco-pixel" src="${art.src}" alt="" style="left:${decoration.x}%;top:${decoration.y}%;width:${decoration.size}px;height:${decoration.size}px;opacity:${decoration.opacity};${rotation};animation:${animation}" />`;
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

  // a real player, not a picture of one: the sample track streams on press.
  // "cover and song info only" layouts get the same artwork and words without
  // the browser's transport, matching what the member's own page will show.
  const playerControls = s.musicPlayer.controls !== false;
  const playerSize = s.layout.sizes?.musicPlayer;
  const playerStyle = playerSize
    ? ` class="ms-player ms-box-sized" style="max-width:100%;${
        playerSize.width !== undefined ? `width:${playerSize.width}px;` : ""
      }${playerSize.height !== undefined ? `height:${playerSize.height}px;` : ""}"`
    : ` class="ms-player"`;
  const player =
    s.musicPlayer.skin === "hidden"
      ? ""
      : `<div${playerStyle} id="ms-player-area" data-ms-part="musicPlayer">
          <div class="ms-player-title"><b>${escapeHtml(s.musicPlayer.label || "My profile song")}</b></div>
          ${
            data.songUrl
              ? `<audio class="ms-player-audio"${
                  playerControls ? " controls" : ""
                } preload="none" src="${escapeHtml(data.songUrl)}"></audio>`
              : `<div class="ms-player-row"><button class="ms-player-btn" type="button">▶</button><span style="font-size:10px">no file attached</span></div>`
          }
          ${
            playerControls
              ? ""
              : '<div class="ms-player-bar"><span style="width:0%"></span></div>'
          }
          <div style="font-size:10px">${escapeHtml(data.songTitle)} — ${escapeHtml(data.songArtist)}</div>
        </div>`;

  const banner = `<div class="ms-banner" data-ms-part="banner">
      <div class="ms-banner-title">${escapeHtml(s.banner.title || data.displayName)}</div>
    </div>`;

  // the sample profile gets a pfp painted in the theme's own colours, so a
  // preview is never a blank box
  const avatar = data.avatarUrl || themedAvatar(s, 0);
  const picture = `<div class="ms-pic" data-ms-part="profilePic">
      <img src="${escapeHtml(avatar)}" alt="${escapeHtml(data.displayName)}" />
    </div>`;

  const contact = s.layout.showContactBox
    ? withBoxSize(box(
        "Contacting " + escapeHtml(data.displayName.split(" ")[0]),
        `<table class="ms-contact">
          <tr><th>Handle</th><td>@${escapeHtml(data.handle)}</td></tr>
          <tr><th>Mood</th><td>${escapeHtml(data.moodEmoticon)} ${escapeHtml(data.mood)}</td></tr>
          <tr><th>Last login</th><td>just now</td></tr>
          <tr><th>Send message</th><td><a href="#">send a message</a></td></tr>
          <tr><th>Add friend</th><td><a href="#">add to friends</a></td></tr>
        </table>`,
        "contactBox",
      ), s, "contactBox")
    : "";

  // The player's saved position decides where it appears, exactly as the board
  // does it: "top" puts it under the name (the default, and the first thing a
  // visitor sees), "left"/"right" put it in that column. Rendering it in one
  // fixed spot hid the member's song from the top of their own preview.
  const playerTop = s.musicPlayer.position === "top" ? player : "";
  const playerLeft = s.musicPlayer.position === "left" ? player : "";
  const playerRight = s.musicPlayer.position === "right" ? player : "";

  const custom = sanitizeCustomHtml(s.customHtml);
  const customBox = custom
    ? withBoxSize(
        box(
          `<span class="ms-heading${s.effects.glitterText ? " ms-glitter" : ""}">My own HTML</span>`,
          `<div class="ms-custom-html">${custom}</div>`,
          "customHtml",
        ),
        s,
        "customHtml",
      )
    : "";

  const customPosition = s.layout.customHtmlPosition ?? "bottom";
  const customLeft = customPosition === "left" ? customBox : "";
  const columns =
    s.layout.columns === 1
      ? `<div style="margin-bottom:8px">${picture}${playerLeft}${contact}${customLeft}</div><div>${rightBoxes}${leftBoxes}${playerRight}</div>`
      : `<div style="display:flex;gap:8px;align-items:flex-start">` +
        `<div class="ms-column" style="flex:0 0 24%;min-width:170px">${picture}${playerLeft}${contact}${customLeft}${leftBoxes}</div>` +
        `<div class="ms-column" style="flex:1 1 auto;min-width:0">${rightBoxes}${playerRight}</div>` +
        `</div>`;

  // The same in-page tab strip the real board renders, so a preview never
  // promises a navigation the published profile does not have.
  const tabKeys = order.filter((key) =>
    ["aboutMe", "music", "top8", "friends", "comments"].includes(key),
  );
  const tabLabels: Record<string, string> = {
    aboutMe: "About me",
    music: "Music",
    top8: "Top 8 friends",
    friends: "Friends",
    comments: "Comments",
  };
  const tabs =
    tabKeys.length > 1
      ? `<nav class="ms-tabs" aria-label="Profile sections">${tabKeys
          .map(
            (key, index) =>
              `<a class="ms-tab${index === 0 ? " is-active" : ""}" href="#ms-${
                key === "music" ? "player-area" : key
              }"${index === 0 ? ' aria-current="true"' : ""}>${escapeHtml(
                tabLabels[key] ?? key,
              )}</a>`,
          )
          .join("")}</nav>`
      : "";

  // `position: relative` matters: every decoration and the falling hearts are
  // absolutely positioned, and without a positioned ancestor here they would
  // resolve against the whole preview frame and pile up on top of the banner
  // (the real profile board sets the same thing — see ProfileBoard.tsx).
  return `<div class="ms-profile" data-ms-part="background" style="position:relative" data-ms-variant="${escapeHtml(s.design.variant)}" data-ms-texture="${escapeHtml(s.design.texture)}" data-ms-skin="${escapeHtml(s.musicPlayer.skin)}">
    <div class="ms-page-bg" data-ms-part="background">
      <div class="ms-profile-body" data-ms-part="text">
        ${hearts}${decorations}
        ${banner}
        ${customPosition === "top" && customBox ? `<div style="padding:8px 8px 0">${customBox}</div>` : ""}
        <div style="padding:8px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <div style="font-size:16px;font-weight:bold" class="ms-heading">${escapeHtml(data.displayName)}</div>
            <div style="font-size:10px">${escapeHtml(data.mood)}</div>
          </div>
          ${tabs}
          ${playerTop ? `<div style="margin-bottom:8px">${playerTop}</div>` : ""}
          ${columns}
          ${customPosition === "bottom" ? customBox : ""}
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
  .ms-player-audio { display: block; width: 100%; margin: 4px 0 2px; }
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
<style>${profileFrameCss}</style>
<style>${css}</style>
</head>
<body>
${sampleProfileBody(settings ?? defaultSettings(), data)}
<script>window.__msSettings = ${settingsJson};</script>
${script}
</body>
</html>`;
}
