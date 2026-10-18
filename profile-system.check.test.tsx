/**
 * Verification for the individual profile system — the HTML in a member's
 * profile, their song and their picture, from editing through publication.
 *
 *  1. profile prose: supported HTML renders as design, plain text stays text,
 *     unsafe markup is stripped, and the editor and the published page agree
 *  2. music: the selected song is one track everywhere, survives saving, and
 *     says so when its audio cannot be played
 *  3. pictures: the uploaded picture is the one shown, and a picture that
 *     cannot load falls back to initials instead of another member's face
 */
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://retrospace.test/profile/vesper",
  pretendToBeVisual: true,
});
const g = globalThis as unknown as Record<string, unknown>;
g.window = dom.window;
g.document = dom.window.document;
g.navigator = dom.window.navigator;
g.HTMLElement = dom.window.HTMLElement;
g.Event = dom.window.Event;
g.Node = dom.window.Node;
g.IS_REACT_ACT_ENVIRONMENT = true;

const { test, expect, mock } = await import("bun:test");
const React = (await import("react")).default;
const { act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { renderToStaticMarkup } = await import("react-dom/server");

const themeCore = await import("@/convex/lib/themeCore");
const { defaultSettings, normalizeSettings, buildThemeCss } = themeCore;
const { ProfileBoard } = await import("@/components/ProfileBoard");
const { sampleProfileHtml, SAMPLE_DATA } = await import("@/lib/sampleProfile");
const { profileTracks } = await import("@/lib/profileSong");

/* ======================== 1. profile prose ======================== */

const PROFILE = {
  displayName: "Vesper Kane",
  handle: "vesper",
  moodEmoticon: ":)",
  headline: "~*~ mine ~*~",
  bio: "just a bio",
  songTitle: "Helena",
  songArtist: "My Chemical Romance",
  profileViews: 3,
  createdAt: 1,
  lastActiveAt: 2,
  scene: "emo",
};

function board(
  over: Record<string, unknown> = {},
  props: Record<string, unknown> = {},
  settingsPatch: Record<string, unknown> = {},
) {
  const settings = normalizeSettings({ ...defaultSettings(), ...settingsPatch });
  return renderToStaticMarkup(
    React.createElement(ProfileBoard, {
      profile: { ...PROFILE, ...over },
      settings,
      css: buildThemeCss(settings),
      tracks: [],
      top8: [],
      friendsCount: 0,
      ...props,
    } as never),
  );
}

const HEADING = '<span class="ms-heading">About me</span>';

test("HTML in a profile field renders as design, never as literal code", () => {
  const html = board({ bio: HEADING });

  expect(html).toContain('<div class="ms-rich-text">');
  expect(html).toContain(HEADING);
  // the words are content, not escaped source text
  expect(html).not.toContain("&lt;span");
  expect(html).not.toContain("&amp;lt;");
});

test("the editor preview and the published profile render the same content", () => {
  const bio = `${HEADING}<p>hello <b>world</b></p><ul><li>eyeliner</li></ul>`;
  const css = buildThemeCss(defaultSettings());

  // the published page: no editing affordances at all
  const published = board({ bio });
  // the editor: the same board with its click-to-edit hooks attached
  const editing = board(
    { bio },
    {
      onSelectPart: () => {},
      selectedPart: null,
      onEditText: () => {},
      editingText: null,
      onReorderSection: () => {},
    },
  );

  for (const html of [published, editing]) {
    expect(html).toContain(HEADING);
    expect(html).toContain("<ul><li>eyeliner</li></ul>");
    expect(html).toContain("<b>world</b>");
    expect(html).not.toContain("&lt;span");
  }
  // editing adds the editable wrapper only around the words themselves
  expect(editing).toContain("ms-editable");
  expect(published).not.toContain("ms-editable");
  expect(css.includes("var(--site-")).toBe(false);
});

test("the sandboxed theme preview paints the same HTML as the page", () => {
  const settings = normalizeSettings({
    ...defaultSettings(),
    customHtml: '<div class="ms-box"><div class="ms-box-body">my own box</div></div>',
  });
  const html = sampleProfileHtml(
    { ...settings, banner: { ...settings.banner, title: "hi" } },
    buildThemeCss(settings),
    { ...SAMPLE_DATA, bio: HEADING, songUrl: "" },
  );

  expect(html).toContain('<div class="ms-rich-text">');
  expect(html).toContain(HEADING);
  expect(html).toContain('class="ms-custom-html"');
  expect(html).not.toContain("&lt;span");
  // and the frame carries the styles that dress that markup
  expect(html).toContain(".ms-rich-text h1,");
});

test("plain text keeps its line breaks and is never treated as markup", () => {
  const plain = "line one\nline two <3";
  const html = board({ bio: plain });
  expect(html).not.toContain("ms-rich-text");
  // one span per line, so the typed line break survives as a real break
  expect(html).toContain("line one<br/>");
  expect(html).toContain("line two &lt;3<br/>");
  expect(html).not.toContain("&amp;lt;");

  expect(themeCore.hasHtmlMarkup(plain)).toBe(false);
  expect(themeCore.sanitizeProfileText(plain)).toBe(plain);
  expect(themeCore.hasHtmlMarkup(HEADING)).toBe(true);
});

test("unsafe markup is stripped without losing the formatting around it", () => {
  const dirty = [
    '<span class="ms-heading">safe</span>',
    '<script>alert("x")</script>',
    '<img src="https://evil.test/x.png" onerror="alert(1)" />',
    '<img src="http://insecure.test/x.png" />',
    '<a href="javascript:alert(1)">click</a>',
    '<a href="https://ok.test/" target="_blank">ok</a>',
    '<div style="position: fixed; top: 0">fixed</div>',
  ].join("");
  const clean = themeCore.sanitizeProfileText(dirty);

  expect(clean).toContain('<span class="ms-heading">safe</span>');
  expect(clean).not.toContain("script");
  expect(clean).not.toContain("onerror");
  expect(clean).not.toContain("http://insecure.test");
  expect(clean).not.toContain("javascript:");
  expect(clean).not.toContain("position: fixed");
  // the good link survives, and gains opener protection
  expect(clean).toContain('href="https://ok.test/"');
  expect(clean).toContain("noopener");
});

/* ==================== 2. music: one track, everywhere ==================== */

const song = {
  title: "Helena",
  artist: "My Chemical Romance",
  album: "Three Cheers",
  year: 2004,
  url: "https://files.test/helena.mp3",
  artworkUrl: "https://files.test/cover.jpg",
};

test("the same song reaches the editor preview and the published page", () => {
  const forEditor = profileTracks(song);
  const forPublished = profileTracks(song);
  expect(forEditor).toEqual(forPublished);
  expect(forEditor).toHaveLength(1);
  expect(forEditor[0].title).toBe("Helena");
  expect(forEditor[0].url).toBe("https://files.test/helena.mp3");

  // no song selected: no player, and never a placeholder track
  expect(profileTracks(null)).toEqual([]);
  expect(profileTracks(undefined)).toEqual([]);

  // a song whose audio is gone is still shown, with an empty url the player
  // can explain, instead of silently disappearing
  const broken = profileTracks({ ...song, url: "" });
  expect(broken).toHaveLength(1);
  expect(broken[0].url).toBe("");
});

test("the profile board shows the chosen song, hidden only when the member hid it", () => {
  const css = buildThemeCss(defaultSettings());
  const settings = normalizeSettings(defaultSettings());
  const render = (props: Record<string, unknown>) =>
    renderToStaticMarkup(
      React.createElement(ProfileBoard, {
        profile: PROFILE,
        settings,
        css,
        tracks: profileTracks(song),
        top8: [],
        friendsCount: 0,
        ...props,
      } as never),
    );

  const shown = render({});
  expect(shown).toContain('class="ms-player"');
  expect(shown).toContain("Helena — My Chemical Romance");

  // an unplayable selection still renders the player, with the title intact
  const unplayable = render({ tracks: profileTracks({ ...song, url: "" }) });
  expect(unplayable).toContain("Helena — My Chemical Romance");
  expect(unplayable).toContain('class="ms-player"');

  // hidden means hidden, and the song is not cleared anywhere by that
  expect(render({ hidePlayer: true })).not.toContain('class="ms-player"');
  expect(render({ tracks: [] })).not.toContain('class="ms-player"');
});

/* ------------- music, pictures and theme saves on the server ------------- */

type Ctx = ReturnType<typeof ctxFor>;

function ctxFor(
  options: { url?: string | null; profile?: Record<string, unknown> } = {},
) {
  const patches: { id: string; patch: Record<string, unknown> }[] = [];
  const profile = options.profile ?? { _id: "p1", userId: "u1", handle: "vesper" };
  // a table-aware stub: only "profiles" has a row here, so the rate limiter
  // sees an empty table the way it does on a member's first action
  const chainFor = (table: string) => {
    const chain = {
      withIndex: () => chain,
      order: () => chain,
      take: async () => [],
      collect: async () => [],
      first: async () => (table === "profiles" ? profile : null),
    };
    return chain;
  };
  const ctx = {
    patches,
    db: {
      query: (table: string) => chainFor(table),
      get: async () => ({ _id: "u1", email: "vesper@example.test" }),
      patch: async (id: string, patch: Record<string, unknown>) => {
        patches.push({ id, patch });
      },
      insert: async () => "id",
    },
    storage: {
      getUrl: async () => (options.url === undefined ? "https://files.test/fresh.png" : options.url),
    },
  };
  return ctx;
}

function handlerOf(module: { [key: string]: unknown }, name: string) {
  return (
    module[name] as unknown as {
      _handler: (ctx: Ctx, args: Record<string, unknown>) => Promise<unknown>;
    }
  )._handler;
}

mock.module("@convex-dev/auth/server", () => ({
  getAuthUserId: async () => "u1",
}));

const profiles = await import("@/convex/profiles");
const music = await import("@/convex/lib/music");

test("saving the profile sanitizes markup, and never touches the rest", async () => {
  const update = handlerOf(profiles as never, "update");
  const ctx = ctxFor();
  await update(ctx, { bio: HEADING, interests: "mix CDs\nand <3" });

  const patch = ctx.patches[0].patch;
  expect(ctx.patches[0].id).toBe("p1"); // the caller's own profile, nobody else's
  expect(patch.bio).toBe(HEADING);
  // plain text is stored exactly as typed
  expect(patch.interests).toBe("mix CDs\nand <3");
  // and a profile edit can never overwrite the layout, the song or the picture
  expect(Object.keys(patch).sort()).toEqual(["bio", "interests", "lastActiveAt"]);
  expect("themeSettings" in patch).toBe(false);
  expect("profileSong" in patch).toBe(false);
  expect("avatarUrl" in patch).toBe(false);

  const dirty = ctxFor();
  await update(dirty, { bio: `${HEADING}<script>bad()</script>` });
  expect(String(dirty.patches[0].patch.bio)).toContain('<span class="ms-heading">');
  expect(String(dirty.patches[0].patch.bio)).not.toContain("script");
});

test("saving a profile theme keeps the song, the picture and the banner", async () => {
  const saveTheme = handlerOf(profiles as never, "saveTheme");
  const ctx = ctxFor();
  const me = {
    _id: "p1",
    themeSettings: defaultSettings(),
  };
  const result = (await saveTheme(ctx, { settings: { banner: { title: "new words" } } })) as {
    settings: { banner: { title: string } };
  };

  const patch = ctx.patches[0].patch;
  expect(Object.keys(patch).sort()).toEqual(["lastActiveAt", "themeCss", "themeId", "themeSettings"]);
  expect(result.settings.banner.title).toBe("new words");
  // nothing that belongs to the profile row (music, picture) is in the patch
  expect("profileSong" in patch).toBe(false);
  expect("playlist" in patch).toBe(false);
  expect("avatarUrl" in patch).toBe(false);
  expect("bannerUrl" in patch).toBe(false);
  expect(me.themeSettings).toBeDefined();
});

test("the selected song resolves from the library, and a deleted one still shows", async () => {
  const library = {
    playlist: [
      { id: "s:file1", title: "Helena", artist: "MCR", storageId: "file1" as never },
    ],
  };
  const resolved = await music.resolveProfileSong(
    { storage: { getUrl: async () => "https://files.test/fresh-helena.mp3" } },
    { ...library, profileSong: { trackId: "s:file1", title: "Helena", artist: "MCR" } } as never,
  );
  expect(resolved?.url).toBe("https://files.test/fresh-helena.mp3");
  expect(resolved?.title).toBe("Helena");

  // the library track was deleted after the selection: the song the member
  // chose is still there, saying its audio is missing
  const orphan = await music.resolveProfileSong(
    { storage: { getUrl: async () => null } },
    {
      playlist: [],
      profileSong: { trackId: "s:gone", title: "Helena", artist: "MCR" },
    } as never,
  );
  expect(orphan).not.toBeNull();
  expect(orphan?.title).toBe("Helena");
  expect(orphan?.url).toBe("");

  // a legacy selection with no audio left is still shown rather than dropped
  const legacy = await music.resolveProfileSong(
    { storage: { getUrl: async () => null } },
    { profileSong: { title: "Old Song", artist: "Somebody" } } as never,
  );
  expect(legacy?.title).toBe("Old Song");
  expect(legacy?.url).toBe("");

  // nothing selected means no player at all
  expect(await music.resolveProfileSong({ storage: { getUrl: async () => null } }, {} as never)).toBeNull();
});

test("choosing a song saves it to the caller's own profile, and nothing else", async () => {
  const setProfileSong = handlerOf(profiles as never, "setProfileSong");
  const ctx = ctxFor({
    url: "https://files.test/fresh-helena.mp3",
    profile: {
      _id: "p1",
      userId: "u1",
      handle: "vesper",
      playlist: [
        { id: "s:file1", title: "Helena", artist: "MCR", storageId: "file1" },
      ],
    },
  });

  const chosen = (await setProfileSong(ctx, { trackId: "s:file1" })) as {
    trackId: string;
  };
  expect(chosen.trackId).toBe("s:file1");
  // the caller's profile row, never a neighbouring member's
  expect(ctx.patches[0].id).toBe("p1");
  const patch = ctx.patches[0].patch;
  expect(String((patch.profileSong as { title: string }).title)).toBe("Helena");
  // the temporary storage url is never persisted; reads re-sign it
  expect((patch.profileSong as { url?: string }).url).toBeUndefined();
  expect((patch.profileSong as { storageId?: string }).storageId).toBe("file1");
  // the song text on the profile follows the selection, the layout does not
  expect(patch.songTitle).toBe("Helena");
  expect(patch.profileSongHidden).toBe(false);
  expect("themeSettings" in patch).toBe(false);
  expect("themeCss" in patch).toBe(false);
  expect("avatarUrl" in patch).toBe(false);

  // a track that is not in the member's library is refused, with nothing saved
  const stranger = ctxFor({ profile: { _id: "p1", userId: "u1", playlist: [] } });
  await expect(setProfileSong(stranger, { trackId: "s:someone-elses" })).rejects.toThrow(
    "not in your music library",
  );
  expect(stranger.patches).toHaveLength(0);
});

/* ======================= 3. profile pictures ======================= */

test("the uploaded picture is stored on the caller's own profile", async () => {
  const setAvatar = handlerOf(profiles as never, "setAvatarFromStorage");
  const ctx = ctxFor();
  const url = await setAvatar(ctx, { storageId: "file9" });

  expect(url).toBe("https://files.test/fresh.png");
  expect(ctx.patches[0].id).toBe("p1");
  expect(Object.keys(ctx.patches[0].patch).sort()).toEqual([
    "avatarStorageId",
    "avatarUrl",
    "lastActiveAt",
  ]);
  // a picture upload never rewrites the layout, the song or the banner
  expect("themeSettings" in ctx.patches[0].patch).toBe(false);
  expect("profileSong" in ctx.patches[0].patch).toBe(false);
  expect("bannerUrl" in ctx.patches[0].patch).toBe(false);

  // an upload that cannot be read back is refused, not half-saved
  const brokenCtx = ctxFor({ url: null });
  await expect(setAvatar(brokenCtx, { storageId: "file9" })).rejects.toThrow(
    "could not be read back",
  );
  expect(brokenCtx.patches).toHaveLength(0);
});

test("a picture that cannot load falls back to initials, never to someone else's", async () => {
  const container = dom.window.document.createElement("div");
  dom.window.document.body.appendChild(container);
  const root = createRoot(container);
  const settings = normalizeSettings(defaultSettings());
  const render = (avatarUrl?: string) =>
    root.render(
      React.createElement(ProfileBoard, {
        profile: { ...PROFILE, avatarUrl },
        settings,
        css: buildThemeCss(settings),
        tracks: [],
        top8: [],
        friendsCount: 0,
      } as never),
    );

  // no picture at all: initials
  act(() => render(undefined));
  expect(container.querySelector(".ms-pic-fallback")?.textContent).toBe("VK");
  expect(container.querySelector(".ms-pic img")).toBeNull();

  // the member's own picture is the one shown
  act(() => render("https://files.test/vesper.png"));
  expect(container.querySelector(".ms-pic img")?.getAttribute("src")).toBe(
    "https://files.test/vesper.png",
  );
  expect(container.querySelector(".ms-pic-fallback")).toBeNull();

  // the file is gone: back to initials instead of a broken image
  act(() => {
    container
      .querySelector(".ms-pic img")
      ?.dispatchEvent(new dom.window.Event("error", { bubbles: false }));
  });
  expect(container.querySelector(".ms-pic img")).toBeNull();
  expect(container.querySelector(".ms-pic-fallback")?.textContent).toBe("VK");

  // and a later, working upload is shown again
  act(() => render("https://files.test/vesper-new.png"));
  expect(container.querySelector(".ms-pic img")?.getAttribute("src")).toBe(
    "https://files.test/vesper-new.png",
  );
  act(() => root.unmount());
});
