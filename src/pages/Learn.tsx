import { Box, BtnLink, Notice } from "@/components/retro";
import { useState } from "react";

type Lesson = {
  id: string;
  title: string;
  intro: string;
  steps: string[];
  code?: string;
  note?: string;
};

const LESSONS: Lesson[] = [
  {
    id: "what-is-css",
    title: "What is CSS?",
    intro:
      "HTML is the words on your page. CSS is the instruction sheet that says what those words look like: colours, fonts, spacing, borders, backgrounds.",
    steps: [
      "Every rule has two parts: a selector (what you are styling) and declarations (how it should look).",
      "A declaration is a property and a value, like color: #ff2fd0;",
      "Rules go inside { curly braces } and each declaration ends with a semicolon.",
      "In this editor you never have to write CSS to change colours — the buttons write it for you.",
    ],
    code: `/* selector */ .ms-box-header {\n  /* property: value; */\n  background: #003366;\n  color: #ffffff;\n  letter-spacing: 1px;\n}`,
  },
  {
    id: "what-is-html",
    title: "What is HTML?",
    intro:
      "HTML is the skeleton. Tags like <b> make text bold and <a> makes a link. Classic MySpace let people paste HTML into their profile; this site keeps that power but never lets a tag run code.",
    steps: [
      "Most tags come in pairs: an opening <b> and a closing </b>.",
      "Links look like <a href=\"https://example.com\">words</a>.",
      "Images look like <img src=\"https://…/glitter.gif\" alt=\"sparkles\" />.",
      "This editor does not accept raw HTML, so nobody can sneak a script into your page. Custom CSS is the safe equivalent here.",
    ],
    code: `<b>this is bold</b>\n<a href="https://example.com">a link</a>\n<img src="https://example.com/sparkle.gif" alt="sparkle" />`,
  },
  {
    id: "backgrounds",
    title: "How background images work",
    intro:
      "A background sits behind your content. Small pictures get repeated (tiled) to fill the page, which is exactly how those 2006 glitter tiles worked.",
    steps: [
      "Open the editor and choose Background.",
      "Paste an https image link or press “find one” to search openly licensed pictures.",
      "Set “how it repeats” to tile, repeat sideways, or no repeat.",
      "Use “fill the page” when you have one big picture instead of a tile.",
    ],
    code: `.ms-page-bg {\n  background-image: url("https://example.com/glitter.gif");\n  background-repeat: repeat;\n  background-position: left top;\n}`,
    note: "Only https links are accepted. http links and data: images are rejected because browsers treat them as insecure.",
  },
  {
    id: "fonts",
    title: "How to change fonts",
    intro:
      "A font is chosen by its family name. Safe choices are the ones already installed on almost every computer: Verdana, Arial, Georgia, Times New Roman, Courier New, Comic Sans.",
    steps: [
      "Open Text & fonts in the editor.",
      "Pick a body font (all your writing) and a heading font (section titles).",
      "Change the text size — 10–11px is the authentic 2006 feel, 13–14px is easier to read.",
      "You can set a completely different font just for your banner.",
    ],
    code: `.ms-profile-body { font-family: Verdana, Geneva, sans-serif; font-size: 11px; }\n.ms-heading { font-family: "Comic Sans MS", cursive; }`,
  },
  {
    id: "colors",
    title: "How to change text colours",
    intro:
      "Colours in CSS are written as hex codes: #ff2fd0 is hot pink, #000000 is black, #ffffff is white. You can also use rgba() when you want see-through.",
    steps: [
      "Open Colours in the editor.",
      "Use the colour swatch to pick visually, or type a hex code.",
      "Link colour and link-hover colour are separate — hover is what happens under the mouse.",
      "Box background can be rgba(20,20,20,0.9) so your tiled background shows through slightly.",
    ],
    code: `.ms-profile-body { color: #e8e8e8; }\n.ms-profile-body a { color: #ff3355; }\n.ms-profile-body a:hover { color: #ff8899; }\n.ms-box { background: rgba(20,20,20,0.92); }`,
  },
  {
    id: "banners",
    title: "How to add a profile banner",
    intro:
      "The banner is the wide strip under the top of your profile. It is just a background image on a box with some words on top.",
    steps: [
      "Open Banner & photo in the editor.",
      "Paste an image link or search for one.",
      "Type the words you want on top — “xX_broken_hearts_Xx” is a classic.",
      "Set the height, the font and the alignment.",
    ],
    code: `.ms-banner {\n  height: 130px;\n  background-image: url("https://example.com/banner.jpg");\n  background-size: cover;\n  background-position: center;\n}`,
  },
  {
    id: "tiles",
    title: "How tiled backgrounds work",
    intro:
      "A tile is a small image that repeats in both directions. The trick is that the edges line up, so it looks seamless.",
    steps: [
      "Use a picture that is square-ish and small (under 400×400) for the best look.",
      "Choose “tile (repeat both ways)” so it fills the whole page.",
      "If the pattern looks too busy, add a dark overlay or make the text sit in solid boxes.",
      "Gradients can be used instead of pictures and repeat for free.",
    ],
    code: `.ms-page-bg {\n  background-image: radial-gradient(#ffffff 1px, transparent 1px),\n                    radial-gradient(#ffe3f2 1px, #ffd9ec 1px);\n  background-size: 16px 16px;\n}`,
  },
  {
    id: "links",
    title: "How to style links",
    intro:
      "In 2006, underlined blue links were the default. People loved making them pink, glowing, or bold.",
    steps: [
      "Set link and hover colours in the Colours panel.",
      "For anything more, use the code panel with a selector for .ms-profile-body a.",
      "text-decoration: none removes the underline; add it back on :hover.",
      "Keep contrast readable — pink on black is fine, pink on pink is not.",
    ],
    code: `.ms-profile-body a {\n  color: #ff2fd0;\n  text-decoration: none;\n  text-shadow: 0 0 4px #ff9ad5;\n}`,
  },
  {
    id: "borders",
    title: "How to customise borders",
    intro:
      "Borders are what make a profile look like a profile. Thin solid borders read as 2006; dotted borders read as scene kid; double borders read as goth.",
    steps: [
      "Use Boxes for thickness, style, corners and shadow.",
      "Choose a border colour that matches your header bar.",
      "For a chunky retro look, use 2px solid with no rounded corners.",
      "A box-shadow of 2px 2px 0 #000 is the classic offset shadow.",
    ],
    code: `.ms-box {\n  border: 2px dotted #ff8dc7;\n  border-radius: 0;\n  box-shadow: 3px 3px 0 rgba(0,0,0,0.2);\n}`,
  },
  {
    id: "gifs",
    title: "How to use animated GIFs",
    intro:
      "Animated GIFs are just images. If the file animates, the browser plays it — there is no special code.",
    steps: [
      "Find a GIF you are allowed to use, or upload your own.",
      "Paste the https link into Background, Banner or a decoration.",
      "Use decorations for small sparkles so they do not fight your text.",
      "GIFs can be heavy. Two or three is plenty; ten will make the page crawl.",
    ],
    code: `.ms-deco { animation: ms-float 6s ease-in-out infinite; }\n/* the GIF itself animates on its own */`,
    note: "Respect copyright. Use your own GIFs, public domain files, or openly licensed art — and credit the maker.",
  },
  {
    id: "sections",
    title: "How to customise profile sections",
    intro:
      "Your profile is built from boxes: About me, Interests, Music, Top 8, Comments, and the rest. Each one can be moved.",
    steps: [
      "Click a section in the preview to select it.",
      "Use the Layout panel to move it up or down, or switch to one column.",
      "Hide the contact box if you want a cleaner page.",
      "Your words stay the same when you rearrange — only the order changes.",
    ],
    code: `/* every box shares the same style */\n.ms-box { background: #ffffff; border: 1px solid #6699cc; }\n/* section headers */\n.ms-box-header { background: linear-gradient(#003366, #4a7fb5); color: #fff; }`,
  },
  {
    id: "save-publish",
    title: "How to save and publish a theme",
    intro:
      "Saving applies your design to your own profile. Publishing puts a copy in the community gallery so other people can install it.",
    steps: [
      "Press “Save to my profile” — this is instant and private to you.",
      "Give the layout a name, pick a category and add a few tags.",
      "Press “Publish to the gallery” to share it.",
      "Editing your profile later never changes a published layout's installed copies.",
    ],
    code: `/* nothing to type — the buttons do it */\n/* your saved CSS is downloadable from any layout page */`,
    note: "Everything is versioned. On a layout page you can restore an older version of your own designs.",
  },
];

const FAQ = [
  {
    q: "Which part of my CSS changes the background?",
    a: ".ms-profile .ms-page-bg — that is the element that holds the tiled image, so background-image, background-repeat and background-position all live there. The flat fallback colour is on .ms-profile itself.",
  },
  {
    q: "Why did part of my CSS disappear when I saved?",
    a: "Only genuinely unsafe code is removed: javascript: URLs, CSS expressions, scripts, frames and forms. position: fixed is changed to absolute so it cannot float over the site. Imports are limited to font providers (Google Fonts, Bunny Fonts, Fontshare, Adobe Fonts, cdnfonts) because an arbitrary stylesheet could restyle the whole site. The editor lists every removed line with a warning.",
  },
  {
    q: "Can my layout affect other people's pages?",
    a: "No. Your CSS is scoped to your profile only, and community previews run in a sandboxed frame with no scripts.",
  },
  {
    q: "How do I make my text readable over a busy background?",
    a: "Give your boxes a solid or nearly solid background (box background colour), and use a light text colour on dark tiles. The overlay slider can also darken the background image.",
  },
  {
    q: "What images am I allowed to use?",
    a: "Your own uploads, public domain work, or openly licensed images (the image search shows the licence and creator). Credit the creator when the licence asks for it.",
  },
];

export default function Learn() {
  const [open, setOpen] = useState<string | null>(LESSONS[0].id);

  return (
    <div>
      <div className="retro-page-head">
        <div>
          <h1>Learning centre</h1>
          <p className="retro-meta" style={{ margin: 0 }}>
            Everything you need to make a profile look like 2006 — in plain
            English, with copyable examples.
          </p>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to="/editor" small variant="primary">
            Open the editor
          </BtnLink>
          <BtnLink to="/themes" small>
            Browse layouts
          </BtnLink>
        </div>
      </div>

      <Notice kind="info">
        <b>Two ways to work:</b> the visual editor (buttons and sliders, no code
        at all) or the code panel (real CSS, sanitised and scoped). You can use
        both on the same layout.
      </Notice>

      <div className="learn-grid">
        {LESSONS.map((lesson, index) => (
          <div key={lesson.id} className="retro-box learn-lesson">
            <button
              type="button"
              className="learn-lesson-head"
              onClick={() => setOpen(open === lesson.id ? null : lesson.id)}
              aria-expanded={open === lesson.id}
            >
              <span>
                {index + 1}. {lesson.title}
              </span>
              <span>{open === lesson.id ? "−" : "+"}</span>
            </button>
            {open === lesson.id ? (
              <div className="retro-box-body">
                <p style={{ marginTop: 0 }}>{lesson.intro}</p>
                <ol style={{ paddingLeft: 18, margin: "0 0 6px" }}>
                  {lesson.steps.map((step, stepIndex) => (
                    <li key={stepIndex} style={{ marginBottom: 3 }}>
                      {step}
                    </li>
                  ))}
                </ol>
                {lesson.code ? (
                  <pre className="learn-code">{lesson.code}</pre>
                ) : null}
                {lesson.note ? (
                  <p className="retro-meta" style={{ marginBottom: 0 }}>
                    {lesson.note}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <Box title="Questions people actually ask">
        <dl className="learn-faq">
          {FAQ.map((entry) => (
            <div key={entry.q}>
              <dt>{entry.q}</dt>
              <dd>{entry.a}</dd>
            </div>
          ))}
        </dl>
      </Box>

      <Box title="Ask about your own layout">
        <p style={{ marginTop: 0 }}>
          The AI designer reads your current settings, so it can answer things
          like “which part of my CSS makes the banner red?” and then change it for
          you if you want.
        </p>
        <BtnLink to="/editor" small variant="primary">
          Open the editor and ask
        </BtnLink>
        <p className="retro-meta" style={{ marginBottom: 0 }}>
          No AI on this deployment? The tutorials, presets, image search and the
          full visual editor still work.
        </p>
      </Box>

      <Box title="Old rules that still apply">
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li>Credit people whose art you use.</li>
          <li>Do not make your page flash faster than a strobe light.</li>
          <li>Keep text readable — your friends are reading at 3am.</li>
          <li>No scripts. Ever. That is how the old web got ruined.</li>
          <li>If a layout breaks, restore an older version instead of starting over.</li>
        </ul>
      </Box>
    </div>
  );
}
