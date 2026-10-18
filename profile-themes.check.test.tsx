/**
 * Verification for the personal profile theme system.
 *
 *  1. every original profile theme is still present, unchanged, and the 60
 *     requested themes were added alongside them (never replacing them)
 *  2. each added theme is a whole design, not a background colour: palette,
 *     type, panels, banner, picture frame, player skin and tab design all move
 *  3. instant search ranks, ignores case/space, supports partial words, groups
 *     and combinations, and never invents a theme
 *  4. the generated CSS restyles the tabs and every music-player control while
 *     staying scoped to .ms-profile and never reading a --site-* token
 *  5. applying or previewing a theme preserves profile content, pictures,
 *     music, custom HTML/CSS and decorations
 */
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const {
  PRESETS,
  THEME_GROUPS,
  THEME_GROUP_LABELS,
  THEME_VARIANTS,
  MUSIC_SKINS,
  applyPresetSettings,
  buildThemeCss,
  defaultSettings,
  normalizeSettings,
  presetById,
  presetGroup,
  relatedPresets,
  searchPresets,
  suggestPresets,
} = await import("@/convex/lib/themeCore");
const { ProfileBoard } = await import("@/components/ProfileBoard");
const { ThemeGallery } = await import("@/components/ThemeGallery");
const { ThemeThumb } = await import("@/components/ThemeThumb");
const postcss = (await import("postcss")).default;
const { sampleProfileHtml } = await import("@/lib/sampleProfile");
const { test, expect } = await import("bun:test");

/** The themes that existed before this work; their ids and names must survive. */
const ORIGINAL = {
  "classic-blue": "Classic RetroSpace Blue",
  "emo-2006": "2006 Emo Heartbreak",
  "scene-neon": "Neon Scene Kid",
  "goth-vampire": "Gothic Vampire",
  "pink-glitter": "Pink Glitter Butterfly",
  "y2k-cyber": "Y2K Cyber Chrome",
  "anime-fanpage": "Vintage Anime Fan Page",
  "grunge-scrapbook": "Grunge Scrapbook",
  "kawaii-pastel": "Pastel Kawaii",
  "retro-gaming": "Retro Gaming Arcade",
  "dark-romantic": "Dark Romantic",
  "indie-zine": "Indie Music Zine",
};

/** The 60 themes requested by name. */
const REQUESTED = [
  "Classic MySpace", "Y2K Chrome", "Digital Nostalgia", "Webcore",
  "Y2K Internet", "Retro Arcade", "Vaporwave",
  "Scene Kid", "Scenecore", "Neon Scene", "Rainbow Scene", "Scene Nostalgia",
  "Classic Emo", "Emo Band", "Emo Diary", "Emo Romance", "Black and Red", "Purple Emo",
  "Classic Gothic", "Victorian Gothic", "Romantic Gothic", "Cyber Goth",
  "Dark Academia", "Dark Web Aesthetic", "Midnight Black", "Dark Purple",
  "Grunge", "Punk", "Indie Sleaze", "Ripped Paper", "DIY Collage", "Underground Music",
  "Cyberpunk Neon", "Cyber Glass", "Digital Glitch", "Matrix Green", "Neon Blue",
  "Futuristic Chrome",
  "Soft Pastel", "Dreamy Purple", "Sakura", "Cloud White", "Aurora", "Fairycore",
  "Coquette", "Angelcore", "Kawaii Internet",
  "Ocean Blue", "Forest Green", "Sunset", "Cozy Café", "Rainy Night", "Moonlight",
  "Cherry Red",
  "Minimal Modern", "Midnight Blue", "Retro Pink", "Black and White",
  "Custom Color Studio", "Blank Canvas",
];

const PROFILE = {
  displayName: "Vesper Kane",
  handle: "vesper",
  moodEmoticon: ":)",
  headline: "~*~ mine ~*~",
  location: "Salem, MA",
  age: 19,
  gender: "—",
  avatarUrl: "https://files.test/vesper.png",
  bio: "just a bio",
  whoIdLikeToMeet: "people who still burn CDs",
  interests: "eyeliner",
  favoriteMusic: "MCR",
  favoriteMovies: "The Crow",
  favoriteTv: "Buffy",
  favoriteBooks: "Perks",
  heroes: "my cousin",
  songTitle: "Helena",
  songArtist: "My Chemical Romance",
  profileViews: 3,
  createdAt: 1,
  lastActiveAt: 2,
  scene: "emo",
};

const TRACKS = [
  { title: "Helena", artist: "My Chemical Romance", url: "https://files.test/helena.mp3" },
  { title: "Ohio", artist: "Something Corporate", url: "https://files.test/ohio.mp3" },
];

function boardFor(settings: ReturnType<typeof normalizeSettings>, props = {}) {
  return renderToStaticMarkup(
    React.createElement(ProfileBoard, {
      profile: PROFILE,
      settings,
      css: buildThemeCss(settings),
      tracks: TRACKS,
      top8: [],
      friendsCount: 0,
      ...props,
    } as never),
  );
}

/* ================= 1. catalogue preservation and size ================= */

test("all original profile themes survive with their ids and names", () => {
  for (const [id, name] of Object.entries(ORIGINAL)) {
    const preset = presetById(id);
    expect(preset).toBeTruthy();
    expect(preset?.name).toBe(name);
  }
  // the originals are still first: nothing was reset or reordered away
  expect(PRESETS.slice(0, 12).map((preset) => preset.id)).toEqual(Object.keys(ORIGINAL));
});

test("the 60 requested themes are all present with unique ids", () => {
  for (const name of REQUESTED) {
    expect(PRESETS.filter((preset) => preset.name === name)).toHaveLength(1);
  }
  expect(REQUESTED).toHaveLength(60);
  expect(PRESETS).toHaveLength(72);
  expect(new Set(PRESETS.map((preset) => preset.id)).size).toBe(PRESETS.length);
  expect(new Set(PRESETS.map((preset) => preset.name)).size).toBe(PRESETS.length);
});

test("every theme has a valid group, category and player skin", () => {
  for (const preset of PRESETS) {
    expect(THEME_GROUPS).toContain(presetGroup(preset));
    expect(THEME_GROUP_LABELS[presetGroup(preset)]).toBeTruthy();
    expect(typeof preset.description).toBe("string");
    expect(preset.description.length).toBeGreaterThan(20);
    const skin = preset.patch.musicPlayer?.skin;
    if (skin) expect(MUSIC_SKINS).toContain(skin);
  }
});

/* ============ 2. every added theme is a whole design ================== */

test("each added theme changes the whole profile, not just the background", () => {
  const defaults = defaultSettings();
  for (const preset of PRESETS.slice(12)) {
    const variant = preset.patch.design?.variant;
    expect(THEME_VARIANTS).toContain(variant);
    expect(preset.patch.design?.presetId).toBe(preset.id);

    let changed = 0;
    const patch = preset.patch as unknown as Record<string, any>;
    const compare = (path: string[]) => {
      let a: any = defaults;
      let b: any = patch;
      for (const key of path) {
        a = a?.[key];
        b = b?.[key];
      }
      if (b !== undefined && JSON.stringify(a) !== JSON.stringify(b)) changed += 1;
    };
    [
      ["background", "color"],
      ["background", "imageUrl"],
      ["colors", "text"],
      ["colors", "heading"],
      ["colors", "link"],
      ["colors", "boxBg"],
      ["colors", "boxBorder"],
      ["colors", "headerFrom"],
      ["colors", "accent"],
      ["fonts", "body"],
      ["fonts", "heading"],
      ["boxes", "radius"],
      ["boxes", "borderWidth"],
      ["boxes", "borderStyle"],
      ["banner", "title"],
      ["banner", "titleFont"],
      ["profilePic", "border"],
      ["musicPlayer", "skin"],
      ["design", "variant"],
      ["design", "texture"],
    ].forEach(compare);
    expect(changed).toBeGreaterThanOrEqual(8);
  }
});

test("no two added themes are the same design", () => {
  const signatures = new Set<string>();
  for (const preset of PRESETS.slice(12)) {
    const settings = applyPresetSettings(defaultSettings(), preset);
    signatures.add(
      [
        settings.design.variant,
        settings.design.texture,
        settings.musicPlayer.skin,
        settings.background.color,
        settings.colors.headerFrom,
        settings.colors.headerTo,
        settings.colors.accent,
        settings.fonts.body,
        settings.fonts.heading,
        settings.boxes.radius,
        settings.banner.title,
      ].join("|"),
    );
  }
  expect(signatures.size).toBe(PRESETS.length - 12);
});

/* ====================== 3. instant ranked search ====================== */

test("search updates from a partial term, ignoring case and spare spaces", () => {
  const emo = searchPresets("  EmO ");
  expect(emo.length).toBeGreaterThan(3);
  expect(emo.map((preset) => preset.name)).toContain("Classic Emo");
  expect(emo.map((preset) => preset.name)).not.toContain("Cozy Café");

  const glitch = searchPresets("glit");
  expect(glitch[0].name).toBe("Digital Glitch");
  expect(glitch.map((preset) => preset.name)).toContain("Dark Web Aesthetic");
});

test("an exact theme name ranks first, and colour words are searchable", () => {
  expect(searchPresets("Sakura")[0].name).toBe("Sakura");
  expect(searchPresets("black and red")[0].name).toBe("Black and Red");
  expect(searchPresets("minimal")[0].name).toBe("Minimal Modern");
  expect(searchPresets("Y2K").slice(0, 3).every((p) => /Y2K/i.test(p.name))).toBe(true);
  expect(searchPresets("pink").some((p) => p.name === "Retro Pink")).toBe(true);
  expect(searchPresets("purple").some((p) => p.name === "Purple Emo")).toBe(true);
  expect(searchPresets("gothic").some((p) => p.name === "Classic Gothic")).toBe(true);
  // filler words alone must not pretend everything is relevant
  expect(searchPresets("and")).toEqual([]);
});

test("groups filter search, and the combination only shows that category", () => {
  const purpleEmo = searchPresets("purple", "emo");
  expect(purpleEmo.length).toBeGreaterThan(0);
  expect(purpleEmo.every((preset) => presetGroup(preset) === "emo")).toBe(true);
  expect(purpleEmo.map((preset) => preset.name)).toContain("Purple Emo");

  const pinkCute = searchPresets("pink", "cute");
  expect(pinkCute.every((preset) => presetGroup(preset) === "cute")).toBe(true);
  expect(searchPresets("", "goth").every((preset) => presetGroup(preset) === "goth")).toBe(true);
  expect(searchPresets("", "all")).toHaveLength(PRESETS.length);
});

test("suggestions open real themes and related themes share the aesthetic", () => {
  const suggestion = suggestPresets("sak");
  expect(suggestion[0].id).toBe("sakura");
  expect(suggestPresets("")).toEqual([]);
  for (const preset of relatedPresets(presetById("sakura"))) {
    expect(presetById(preset.id)).toBeTruthy();
    expect(preset.id).not.toBe("sakura");
  }
  expect(relatedPresets(presetById("sakura")).length).toBeGreaterThan(0);
  // an impossible search has no fake results
  expect(searchPresets("zzzzzz")).toEqual([]);
});

/* =============== 4. theme-aware CSS, tabs and player ================== */

test("every theme styles the whole page, tabs and every player control", () => {
  for (const preset of PRESETS) {
    const settings = applyPresetSettings(defaultSettings(), preset);
    const css = buildThemeCss(settings);
    expect(css).toContain(".ms-profile .ms-tabs");
    expect(css).toContain(".ms-profile .ms-tab");
    expect(css).toContain(".ms-profile .ms-player");
    expect(css).toContain("--ms-music-bg");
    expect(css).toContain("--ms-music-accent");
    expect(css).toContain(".ms-player-btn:hover");
    expect(css).toContain(".ms-player-seek");
    expect(css).toContain(".ms-player-track");
    expect(css).toContain(".ms-player-cover");
    expect(css).toContain(".ms-box-header");
    expect(css).toContain(".ms-banner-title");
    expect(css).toContain(".ms-pic img");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).not.toContain("--site-");
  }
});

test("every generated stylesheet is valid CSS", () => {
  for (const preset of PRESETS) {
    const css = buildThemeCss(applyPresetSettings(defaultSettings(), preset));
    // postcss throws on a malformed declaration such as a missing property
    // name, which browsers would silently drop
    expect(() => postcss.parse(css)).not.toThrow();
  }
});

test("different design languages produce genuinely different components", () => {
  const cssFor = (id: string) => buildThemeCss(applyPresetSettings(defaultSettings(), presetById(id)));
  expect(cssFor("classic-gothic")).toContain("border-style: double");
  expect(cssFor("retro-arcade")).toContain("text-transform: uppercase");
  expect(cssFor("cyberpunk-neon")).toContain("clip-path");
  expect(cssFor("digital-glitch")).toContain("'Lucida Console'");
  expect(cssFor("sakura")).toContain("#ff");
  expect(cssFor("classic-myspace")).toContain(".ms-player");
  expect(cssFor("classic-myspace")).not.toBe(cssFor("classic-gothic"));
});

test("the published board renders the theme on tabs and the music player", () => {
  const settings = applyPresetSettings(defaultSettings(), presetById("cyberpunk-neon"));
  const html = boardFor(settings);
  expect(html).toContain('data-ms-variant="cyber"');
  expect(html).toContain('data-ms-texture="grid"');
  expect(html).toContain('data-ms-skin="cyber"');
  expect(html).toContain('class="ms-tabs"');
  expect(html).toContain("ms-tab is-active");
  expect(html).toContain('id="ms-aboutMe"');
  expect(html).toContain('class="ms-columns"');
  // transport + playlist are real controls, not a picture of a player
  expect(html).toContain('aria-label="Previous track"');
  expect(html).toContain('aria-label="Next track"');
  expect(html).toContain('aria-label="Mute"');
  expect(html).toContain("ms-player-track");
  expect(html).toContain("Helena — My Chemical Romance");
  expect(html).toContain("https://files.test/helena.mp3");
  expect(html).toContain("https://files.test/vesper.png");
});

test("the sandboxed preview and the published page share the theme design", () => {
  const settings = applyPresetSettings(defaultSettings(), presetById("classic-gothic"));
  const html = sampleProfileHtml(settings, buildThemeCss(settings));
  expect(html).toContain('data-ms-variant="goth"');
  expect(html).toContain('data-ms-texture="noise"');
  expect(html).toContain('class="ms-tabs"');
  expect(html).toContain("ms-tab is-active");
  expect(html).toContain("ms-player");
  expect(html).toContain(".ms-tabs");
  // the generated theme CSS is isolated; the frame stylesheet only mentions
  // --site-* in its own explanatory comment
  expect(buildThemeCss(settings)).not.toContain("--site-");
});

test("switching themes keeps the same song and the same picture", () => {
  const emo = boardFor(applyPresetSettings(defaultSettings(), presetById("classic-emo")));
  const sakura = boardFor(applyPresetSettings(defaultSettings(), presetById("sakura")));
  for (const html of [emo, sakura]) {
    expect(html).toContain("Helena — My Chemical Romance");
    expect(html).toContain("https://files.test/helena.mp3");
    expect(html).toContain("https://files.test/vesper.png");
  }
  expect(emo).not.toBe(sakura);
});

/* ============ 5. applying preserves content and customization ========= */

test("applying a theme preserves pictures, words, music and custom code", () => {
  const base = normalizeSettings({
    ...defaultSettings(),
    background: { ...defaultSettings().background, imageUrl: "https://files.test/wall.png" },
    banner: {
      ...defaultSettings().banner,
      imageUrl: "https://files.test/banner.png",
      title: "my own words",
    },
    musicPlayer: { ...defaultSettings().musicPlayer, label: "the song of the summer", controls: false },
    layout: {
      ...defaultSettings().layout,
      order: ["comments", "aboutMe", "music"],
      showContactBox: false,
      showMoodEmoticon: false,
    },
    decorations: [
      { id: "mine", kind: "emoji", value: "🦇", x: 10, y: 20, size: 24, rotate: 0, opacity: 1, animation: "float" },
    ],
    advancedCss: ".ms-box { letter-spacing: 1px; }",
    customHtml: "<b>hello</b>",
    design: { ...defaultSettings().design, presetId: "classic-blue" },
  });

  for (const id of ["sakura", "cyber-goth", "blank-canvas", "classic-myspace"]) {
    const next = applyPresetSettings(base, presetById(id));
    expect(next.background.imageUrl).toBe("https://files.test/wall.png");
    expect(next.banner.imageUrl).toBe("https://files.test/banner.png");
    expect(next.banner.title).toBe("my own words");
    expect(next.musicPlayer.label).toBe("the song of the summer");
    expect(next.musicPlayer.controls).toBe(false);
    expect(next.layout.showContactBox).toBe(false);
    expect(next.layout.showMoodEmoticon).toBe(false);
    // the saved order is preserved; the theme only changes its appearance
    expect(next.layout.order.slice(0, 3)).toEqual(["comments", "aboutMe", "music"]);
    expect(next.decorations.map((decoration) => decoration.id)).toEqual(["mine"]);
    expect(next.advancedCss).toContain("letter-spacing");
    expect(next.customHtml).toContain("hello");
    expect(next.design.presetId).toBe(id);
    // a theme was actually applied
    expect(next.colors.accent).not.toBe(base.colors.accent);
  }
  // the member's saved settings were not mutated by a preview/apply
  expect(base.design.presetId).toBe("classic-blue");
  expect(base.banner.title).toBe("my own words");
});

/* ============================ 6. the gallery ========================== */

test("the gallery renders one genuine card per catalogue theme", () => {
  const html = renderToStaticMarkup(
    React.createElement(ThemeGallery, {
      activePresetId: "sakura",
      onApply: () => {},
    } as never),
  );
  expect((html.match(/<article/g) ?? []).length).toBe(PRESETS.length);
  expect(html).toContain('aria-label="Search profile themes"');
  expect(html).toContain("All Themes");
  expect(html).toContain("Gothic and Dark");
  expect(html).toContain("Applied");
  expect(html).toContain("Sakura");
  expect(html).toContain("theme-thumb");
});

test("a theme card thumbnail shows banner, picture, panels, tabs and player", () => {
  const settings = applyPresetSettings(defaultSettings(), presetById("vaporwave"));
  const html = renderToStaticMarkup(React.createElement(ThemeThumb, { settings } as never));
  expect(html).toContain("theme-thumb-banner");
  expect(html).toContain("theme-thumb-pic");
  expect(html).toContain("theme-thumb-panel");
  expect(html).toContain("theme-thumb-tabs");
  expect(html).toContain("theme-thumb-player");
  expect(html).toContain("data-variant=\"vapor\"");
});
