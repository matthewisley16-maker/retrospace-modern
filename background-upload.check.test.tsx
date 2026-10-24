/**
 * Uploading a background picture for a profile.
 *
 * The picture has to survive the whole path: the file check, Convex storage,
 * the saved theme settings (not just an editor draft), the generated
 * stylesheet, and the remove action. These checks cover the server helpers and
 * the editor wiring; the visible upload button cannot be clicked here.
 */
import { expect, test } from "bun:test";
import fs from "node:fs/promises";

const { saveBackground, removeBackground } = await import(
  "@/convex/lib/profileAssets"
);
const { buildThemeCss, defaultSettings, normalizeSettings } = await import(
  "@/convex/lib/themeCore"
);
const { imageFileProblem, contentTypeForFile } = await import("@/lib/upload");

type Row = Record<string, unknown>;

const STORAGE_HOST = "https://nautical-gnat-920.convex.cloud";

function ctxWith(url: string | null) {
  const patches: { id: string; patch: Row }[] = [];
  return {
    patches,
    ctx: {
      db: {
        patch: async (id: string, patch: Row) => {
          patches.push({ id, patch });
        },
      },
      storage: {
        getUrl: async (storageId: string) =>
          url ? `${url}/api/storage/${storageId}` : null,
      },
    },
  };
}

type PatchedTheme = {
  themeSettings: {
    background: { imageUrl: string; color: string; repeat: string; size: string };
    banner: { imageUrl: string };
  };
  themeCss: string;
};

function profileWith(settings: unknown) {
  return { _id: "profiles:me", themeSettings: settings } as never;
}

/* ======================= 1. the saved background ======================= */

test("an uploaded background is written to the profile and not just a draft", async () => {
  const base = defaultSettings();
  const { ctx, patches } = ctxWith(STORAGE_HOST);
  const me = profileWith({
    ...base,
    background: { ...base.background, color: "#101020", imageUrl: "" },
    banner: { ...base.banner, imageUrl: "https://files.test/banner.png" },
  });

  const saved = await saveBackground(ctx as never, me, "storage:123" as never);
  expect(saved.url).toBe(`${STORAGE_HOST}/api/storage/storage:123`);

  expect(patches).toHaveLength(1);
  expect(patches[0].id).toBe("profiles:me");
  const patch = patches[0].patch as PatchedTheme;

  // the new picture is on the layout
  expect(patch.themeSettings.background.imageUrl).toBe(saved.url);
  // a photograph fills the page rather than tiling at its own size
  expect(patch.themeSettings.background.size).toBe("cover");
  expect(patch.themeSettings.background.repeat).toBe("no-repeat");
  // and nothing else on the layout was disturbed
  expect(patch.themeSettings.background.color).toBe("#101020");
  expect(patch.themeSettings.banner.imageUrl).toBe("https://files.test/banner.png");

  // the public page reads themeCss, so the picture has to be in it
  expect(patch.themeCss).toContain(`background-image: url("${saved.url}")`);
  expect(patch.themeCss).toBe(saved.css);
});

test("the uploaded URL survives normalization and produces valid CSS", () => {
  const base = defaultSettings();
  const url = `${STORAGE_HOST}/api/storage/storage:abc`;
  const settings = normalizeSettings({
    ...base,
    background: { ...base.background, imageUrl: url },
  });

  expect(settings.background.imageUrl).toBe(url);
  expect(buildThemeCss(settings)).toContain(`background-image: url("${url}")`);
});

test("removing the background clears only the picture", async () => {
  const base = defaultSettings();
  const url = `${STORAGE_HOST}/api/storage/storage:gone`;
  const { ctx, patches } = ctxWith(STORAGE_HOST);
  const me = profileWith({
    ...base,
    background: {
      ...base.background,
      color: "#223344",
      imageUrl: url,
      repeat: "repeat",
      size: "auto",
    },
  });

  const removed = await removeBackground(ctx as never, me);
  expect(removed.cleared).toBe(true);

  const patch = patches[0].patch as PatchedTheme;
  expect(patch.themeSettings.background.imageUrl).toBe("");
  expect(patch.themeSettings.background.color).toBe("#223344");
  expect(patch.themeCss).not.toContain(url);
});

test("a preset's gradient background can be removed like a photo", async () => {
  const base = defaultSettings();
  // presets keep their patterns in the same field as uploaded pictures
  const pattern =
    "radial-gradient(#2a1218 1px, transparent 1px), radial-gradient(#2a1218 1px, #150a0d 1px)";
  const { ctx, patches } = ctxWith(STORAGE_HOST);
  const me = profileWith({
    ...base,
    background: { ...base.background, color: "#150a0d", imageUrl: pattern },
  });

  const removed = await removeBackground(ctx as never, me);
  expect(removed.cleared).toBe(true);

  const patch = patches[0].patch as PatchedTheme;
  expect(patch.themeSettings.background.imageUrl).toBe("");
  expect(patch.themeSettings.background.color).toBe("#150a0d");
  expect(patch.themeCss).not.toContain("radial-gradient(#2a1218");
});

test("an upload that cannot be read back is refused, not half-saved", async () => {
  const { ctx, patches } = ctxWith(null);
  await expect(
    saveBackground(ctx as never, profileWith(defaultSettings()), "storage:bad" as never),
  ).rejects.toThrow(/could not be read back/i);
  expect(patches).toHaveLength(0);
});

/* ======================= 2. choosing the file ======================= */

test("a picture with a blank browser MIME type is still accepted", () => {
  const png = new File([new Uint8Array([137, 80, 78, 71])], "wall.png", { type: "" });
  const jpeg = new File([new Uint8Array([1, 2, 3])], "photo.JPG", {
    type: "application/octet-stream",
  });
  expect(imageFileProblem(png)).toBeNull();
  expect(imageFileProblem(jpeg)).toBeNull();

  const webp = new File([new Uint8Array([1])], "tile.webp", { type: "image/webp" });
  expect(imageFileProblem(webp)).toBeNull();
});

test("a blank MIME type is uploaded with the type implied by the name", () => {
  const png = new File([new Uint8Array([1])], "tile.PNG", { type: "" });
  const jpeg = new File([new Uint8Array([1])], "photo.jpeg", {
    type: "application/octet-stream",
  });
  const typed = new File([new Uint8Array([1])], "cat.webp", { type: "image/webp" });
  const other = new File([new Uint8Array([1])], "notes.txt", { type: "" });

  expect(contentTypeForFile(png)).toBe("image/png");
  // a real type always wins over the extension
  expect(contentTypeForFile(typed)).toBe("image/webp");
  // a generic type is replaced by the extension's image type
  expect(contentTypeForFile(jpeg)).toBe("image/jpeg");
  expect(contentTypeForFile(other)).toBe("application/octet-stream");
});

test("non-pictures are still refused, even with no MIME type", () => {
  const text = new File([new Uint8Array([1])], "notes.txt", { type: "" });
  expect(imageFileProblem(text)).toMatch(/not a picture/i);

  const empty = new File([], "empty.png", { type: "image/png" });
  expect(imageFileProblem(empty)).toMatch(/empty/i);
});

/* ======================= 3. the editor wiring ======================= */

test("the background panel uploads, previews and removes the picture", async () => {
  const editor = await fs.readFile("src/pages/Editor.tsx", "utf8");

  // the upload is persisted, not left in the preview draft
  expect(editor).toContain("setBackgroundFromStorage({ storageId })");
  expect(editor).toContain("clearBackground({})");
  expect(editor).toContain('uploadPicture(file, "background")');
  expect(editor).toContain("Background picture uploaded and saved");
  expect(editor).toContain("Background picture removed from your profile.");

  // the control is easy to find, and shows what is currently behind the boxes
  expect(editor).toContain("Upload background picture");
  expect(editor).toContain("editor-bg-thumb");
  expect(editor).toContain("Remove background picture");
  expect(editor).toContain("uploading… {uploadPercent}%");

  // presets store their patterns as gradients in the same field, so the
  // remove control cannot be limited to https pictures or those layouts
  // would have no way to get rid of the background at all
  expect(editor).not.toContain('draft.background.imageUrl.startsWith("https://")');
  expect(editor).toContain("backgroundIsPicture");
  expect(editor).toContain("No background picture right now");
  expect(editor).toContain("editor-bg-thumb-pattern");
});

test("the profile keeps showing the uploaded picture after a save", async () => {
  const page = await fs.readFile("src/pages/Profile.tsx", "utf8");
  // the public page rebuilds the stylesheet from saved settings, so a stored
  // background URL is all it takes for visitors to see the picture
  expect(page).toContain("buildThemeCss(settings, settings.advancedCss)");
});
