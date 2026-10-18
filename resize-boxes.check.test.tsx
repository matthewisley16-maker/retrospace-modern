/**
 * Drag-to-resize for profile boxes.
 *
 * These checks cover the promise from the member's side:
 *  - a drag on an edge changes only the dimension that edge owns, a corner
 *    changes both, and nothing can be dragged to an unusable size
 *  - the published page and the sandboxed preview draw the saved size, and a
 *    published page never shows a resize handle
 *  - the editor draws visible handles with the right cursors on sections, the
 *    player, the contact box and member HTML
 *  - sizes survive a theme change and a save, and can be reset
 */
import { expect, test } from "bun:test";
import fs from "node:fs/promises";

const React = (await import("react")).default;
const { renderToStaticMarkup } = await import("react-dom/server");
const { ProfileBoard } = await import("@/components/ProfileBoard");
const { sampleProfileHtml } = await import("@/lib/sampleProfile");
const themeCore = await import("@/convex/lib/themeCore");
const {
  PRESETS,
  applyPresetSettings,
  boxSizeLimits,
  buildThemeCss,
  defaultSettings,
  normalizeSettings,
  withMemberBoxSizes,
} = themeCore;
const {
  RESIZE_EDGES,
  clampBoxSize,
  keyboardResize,
  resizeBoxSize,
} = await import("@/lib/boxResize");

const PROFILE = {
  displayName: "Vesper Kane",
  handle: "vesper",
  moodEmoticon: ":)",
  headline: "mine",
  bio: "a bio long enough to fill a couple of lines",
  whoIdLikeToMeet: "",
  interests: "eyeliner",
  favoriteMusic: "",
  favoriteMovies: "",
  favoriteTv: "",
  favoriteBooks: "",
  heroes: "",
  songTitle: "Helena",
  songArtist: "My Chemical Romance",
  profileViews: 3,
  createdAt: 1,
  lastActiveAt: 2,
  scene: "emo",
};

function board(
  sizes: Record<string, { width?: number; height?: number }> = {},
  editor = false,
) {
  const settings = normalizeSettings({
    ...defaultSettings(),
    layout: { ...defaultSettings().layout, sizes },
  } as never);
  const onResizeBox = editor
    ? () => {
        /* the editor records the gesture */
      }
    : undefined;
  return renderToStaticMarkup(
    React.createElement(ProfileBoard, {
      profile: PROFILE,
      settings,
      css: buildThemeCss(settings),
      tracks: [],
      top8: [],
      friendsCount: 0,
      ...(onResizeBox ? { onResizeBox } : {}),
    } as never),
  );
}

/* ===================== 1. the resize arithmetic ===================== */

test("each edge changes only the dimension it owns, corners change both", () => {
  const start = { width: 400, height: 300 };
  const run = (edge: Parameters<typeof resizeBoxSize>[0]["edge"]) =>
    resizeBoxSize({
      edge,
      start,
      dx: 50,
      dy: 30,
      boxKey: "aboutMe",
      containerWidth: 500,
    });

  expect(run("e")).toEqual({ width: 450, height: 300 });
  expect(run("w")).toEqual({ width: 350, height: 300 });
  expect(run("s")).toEqual({ width: 400, height: 330 });
  expect(run("n")).toEqual({ width: 400, height: 270 });
  expect(run("se")).toEqual({ width: 450, height: 330 });
  expect(run("sw")).toEqual({ width: 350, height: 330 });
  expect(run("ne")).toEqual({ width: 450, height: 270 });
  expect(run("nw")).toEqual({ width: 350, height: 270 });
});

test("a box cannot be dragged to nothing or past its column", () => {
  const limits = boxSizeLimits("aboutMe");

  const tiny = resizeBoxSize({
    edge: "se",
    start: { width: 400, height: 300 },
    dx: -5000,
    dy: -5000,
    boxKey: "aboutMe",
    containerWidth: 500,
  });
  expect(tiny.width).toBe(limits.minWidth);
  expect(tiny.height).toBe(limits.minHeight);

  // the column is the ceiling, not the theme's theoretical maximum
  const huge = resizeBoxSize({
    edge: "se",
    start: { width: 400, height: 300 },
    dx: 5000,
    dy: 5000,
    boxKey: "aboutMe",
    containerWidth: 260,
  });
  expect(huge.width).toBe(260);
  expect(huge.height).toBe(limits.maxHeight);

  // a cell narrower than the minimum still wins over the saved width
  const narrow = boxSizeLimits("comments");
  expect(clampBoxSize("comments", { width: 10, height: 10 }).width).toBe(
    narrow.minWidth,
  );
});

test("arrow keys nudge a box, more with shift held", () => {
  expect(keyboardResize("ArrowRight", false)).toEqual({ width: 8, height: 0 });
  expect(keyboardResize("ArrowLeft", true)).toEqual({ width: -24, height: 0 });
  expect(keyboardResize("ArrowDown", false)).toEqual({ width: 0, height: 8 });
  expect(keyboardResize("ArrowUp", true)).toEqual({ width: 0, height: -24 });
  expect(keyboardResize("Enter", false)).toBeNull();
});

/* ================= 2. saved sizes: model + validation ================ */

test("sizes are kept in range, unknown boxes are dropped, a fresh layout has none", () => {
  const fresh = normalizeSettings({});
  expect(fresh.layout.sizes).toEqual({});

  const normalized = normalizeSettings({
    layout: {
      sizes: {
        aboutMe: { width: 420, height: 260 },
        // absurd values are pulled back into the limits for that box
        interests: { width: 5, height: 99999 },
        // a key that is not a box must never be stored
        "not-a-box": { width: 400 },
        comments: { width: Number.NaN },
      },
    },
  });
  expect(normalized.layout.sizes.aboutMe).toEqual({ width: 420, height: 260 });
  expect(normalized.layout.sizes.interests?.width).toBe(
    boxSizeLimits("interests").minWidth,
  );
  expect(normalized.layout.sizes.interests?.height).toBe(
    boxSizeLimits("interests").maxHeight,
  );
  expect(normalized.layout.sizes["not-a-box" as never]).toBeUndefined();
  expect(normalized.layout.sizes.comments).toBeUndefined();
});

test("a saved size is not thrown away when the member changes theme", () => {
  const withSizes = normalizeSettings({
    layout: { sizes: { aboutMe: { width: 380, height: 240 } } },
  });
  const themed = applyPresetSettings(withSizes, PRESETS[0]);
  expect(themed.layout.sizes).toEqual({ aboutMe: { width: 380, height: 240 } });
  // and the theme still changed everything it is supposed to change
  expect(themed.design.presetId).toBe(PRESETS[0].id);
});

test("trying another layout keeps the member's own sizes", async () => {
  const mine = normalizeSettings({
    layout: { sizes: { aboutMe: { width: 333 } } },
  });
  const theirTheme = normalizeSettings({
    layout: { sizes: { interests: { width: 222 } } },
  });

  expect(withMemberBoxSizes(theirTheme, mine).layout.sizes).toEqual({
    aboutMe: { width: 333 },
  });
  // a member who never resized anything gets the layout's own proportions
  expect(withMemberBoxSizes(theirTheme, undefined).layout.sizes).toEqual({
    interests: { width: 222 },
  });
  // the server applies the same rule when a layout is installed
  const themes = await fs.readFile("src/convex/themes.ts", "utf8");
  expect(themes).toContain("withMemberBoxSizes(");
});

/* ============ 3. the public page and the sandboxed preview =========== */

test("the published profile draws the saved size and never a handle", () => {
  const html = board({ aboutMe: { width: 420, height: 260 } });
  expect(html).toContain('id="ms-aboutMe"');
  expect(html).toContain("width:420px");
  expect(html).toContain("height:260px");
  expect(html).toContain("ms-box-sized");
  // a visitor cannot grab an edge on someone else's page
  expect(html).not.toContain("ms-resize-handle");
  expect(html).not.toContain("ms-box-resizable");
});

test("resizing one box leaves every other box at its theme size", () => {
  const html = board({ aboutMe: { width: 420, height: 260 } });
  // interests is untouched: the plain box markup, with no inline size
  expect(html).toContain('<div id="ms-interests" class="ms-box">');
  expect(html).not.toContain(
    'id="ms-interests" class="ms-box ms-box-sized"',
  );
});

test("the sandboxed preview applies the same sizes as the page", () => {
  const settings = normalizeSettings({
    ...defaultSettings(),
    layout: {
      ...defaultSettings().layout,
      sizes: {
        aboutMe: { width: 400, height: 220 },
        musicPlayer: { width: 320, height: 140 },
        customHtml: { width: 300 },
      },
    },
    customHtml: "<b>my own html</b>",
  } as never);
  const html = sampleProfileHtml(settings, buildThemeCss(settings));

  expect(html).toContain('id="ms-aboutMe"');
  expect(html).toContain("width:400px");
  expect(html).toContain("height:220px");
  expect(html).toContain("width:320px");
  expect(html).toContain("height:140px");
  expect(html).toContain("width:300px");
  // the preview is a preview: it must not render a handle either (the sheet
  // itself may mention the class, so look for the markup)
  expect(html).not.toContain('class="ms-resize-handle');
});

/* ==================== 4. the editor's handles ======================== */

test("the editor puts eight handles on a box, with the right cursors", () => {
  const html = board({}, true);

  expect(html).toContain("ms-box-resizable");
  for (const edge of RESIZE_EDGES) {
    expect(html).toContain(`ms-resize-handle ms-resize-${edge}`);
  }
  // every handle is a real button with an accessible name, so a touch screen
  // and a keyboard can use the same controls as a mouse
  expect(html).toContain('aria-label="Resize About me from the bottom right corner"');
  expect(html.match(/ms-resize-handle/g)?.length).toBeGreaterThanOrEqual(8);
  // a box that has never been sized keeps its natural, theme default size
  expect(html).toContain('id="ms-aboutMe" class="ms-box ms-box-resizable"');
  expect(html).not.toContain('id="ms-aboutMe" class="ms-box ms-box-resizable ms-box-sized"');
});

test("the player, the contact box and member HTML can be resized too", () => {
  const settings = normalizeSettings({
    ...defaultSettings(),
    layout: {
      ...defaultSettings().layout,
      sizes: {
        musicPlayer: { width: 340, height: 120 },
        contactBox: { width: 260 },
        customHtml: { height: 180 },
      },
    },
    customHtml: "<b>mine</b>",
  } as never);
  const html = renderToStaticMarkup(
    React.createElement(ProfileBoard, {
      profile: PROFILE,
      settings,
      css: buildThemeCss(settings),
      tracks: [{ title: "Helena", artist: "MCR", url: "https://example.com/a.mp3" }],
      top8: [],
      friendsCount: 0,
      onResizeBox: () => {},
    } as never),
  );

  expect(html).toContain('id="ms-player-area"');
  expect(html).toContain("width:340px");
  expect(html).toContain('aria-label="Resize Music player from the left edge"');
  expect(html).toContain('aria-label="Resize Contact box from the top edge"');
  expect(html).toContain('aria-label="Resize My own HTML from the top edge"');
  expect(html).toContain("height:180px");
});

test("the cursors, touch fallback and the scrollable sized box are in the stylesheet", async () => {
  const css = await fs.readFile("src/styles/profileFrame.css", "utf8");
  for (const cursor of [
    "ew-resize",
    "ns-resize",
    "nesw-resize",
    "nwse-resize",
  ]) {
    expect(css).toContain(`cursor: ${cursor}`);
  }
  // visible handles on a device without hover, and a bigger target
  expect(css).toContain("@media (pointer: coarse)");
  expect(css).toContain("touch-action: none");
  // a box made shorter than its content still scrolls instead of clipping it
  expect(css).toContain(".ms-box-sized > .ms-box-body");
  expect(css).toContain("overflow: auto");
});

test("the editor saves the drag, undo closes the whole gesture, and reset exists", async () => {
  const editor = await fs.readFile("src/pages/Editor.tsx", "utf8");
  expect(editor).toContain("onResizeBox={resizeBox}");
  expect(editor).toContain("resizeBase");
  expect(editor).toContain("resetBoxSize");
  expect(editor).toContain("reset every box size");
  // the preview is the live board, not a screenshot: the handles are here
  expect(editor).toContain("Live preview");

  const boardSource = await fs.readFile("src/components/ProfileBoard.tsx", "utf8");
  expect(boardSource).toContain("<ResizeHandles");
  // no handles without the editor callback
  expect(boardSource).toContain("if (!onResizeBox) return null;");
});
