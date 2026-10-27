import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import {
  buildThemeCss,
  defaultSettings,
  normalizeSettings,
} from "./lib/themeCore";
import { currentProfile, rateLimit, requireProfile } from "./lib/util";

/**
 * The member's own file shelf for custom profile code.
 *
 * Uploaded pictures and fonts live in Convex storage and are referenced from
 * HTML and CSS by their persistent URL. Imported `.html`, `.css` and `.js`
 * files keep their text here (bounded), with the path they had in the project,
 * so a project's own links (style.css, img/tile.gif) can be resolved again
 * later, after a refresh or on another device.
 *
 * Everything is scoped to the member's profile: another member's files are
 * never returned and cannot be changed.
 */

const MAX_ASSETS_PER_PROFILE = 80;
const MAX_CODE_FILES = 40;
const MAX_CODE_FILE_CHARS = 150_000;
/** Keeps a project inside one Convex document and well under the 1 MB limit. */
const MAX_PROJECT_CHARS = 400_000;

const codeKind = v.union(
  v.literal("html"),
  v.literal("css"),
  v.literal("js"),
);

export const CODE_KINDS = ["html", "css", "js"] as const;
export type CodeKind = (typeof CODE_KINDS)[number];

/** A project path as stored: relative, forward slashes, no climbing out. */
export function cleanPath(raw: unknown, name: string): string {
  const value = String(raw ?? name ?? "")
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .replace(/^(\.\/)+/, "")
    .trim()
    .slice(0, 180);
  const parts = value
    .split("/")
    .filter((part) => part && part !== "." && part !== "..");
  return (parts.join("/") || String(name ?? "file").slice(0, 120)).slice(0, 180);
}

function extension(value: string): string {
  return /\.([a-z0-9]+)$/i.exec(value)?.[1]?.toLowerCase() ?? "";
}

function kindForPath(path: string): CodeKind | null {
  const ext = extension(path);
  if (ext === "html" || ext === "htm") return "html";
  if (ext === "css") return "css";
  if (ext === "js" || ext === "mjs") return "js";
  return null;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return [];
    const rows = await ctx.db
      .query("profileAssets")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .order("desc")
      .take(MAX_ASSETS_PER_PROFILE);
    return rows.map((row) => ({
      _id: row._id,
      kind: row.kind,
      url: row.url,
      name: row.name,
      path: row.path,
      content: row.content,
      size: row.size,
      entry: row.entry,
      width: row.width,
      height: row.height,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  },
});

export const register = mutation({
  args: {
    storageId: v.id("_storage"),
    name: v.string(),
    kind: v.union(v.literal("image"), v.literal("font")),
    path: v.optional(v.string()),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `asset-upload:${me._id}`, 80, 60 * 60 * 1000);

    const url = await ctx.storage.getUrl(args.storageId);
    if (!url) throw new Error("That upload could not be read back from storage.");

    const rows = await ctx.db
      .query("profileAssets")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .collect();

    const existing = rows.find((row) => row.url === url);
    if (existing) {
      return {
        _id: existing._id,
        kind: existing.kind,
        url: existing.url,
        name: existing.name,
        path: existing.path,
        width: existing.width,
        height: existing.height,
      };
    }
    const name = args.name.trim().slice(0, 80) || "upload";
    const path = cleanPath(args.path ?? name, name);
    // Re-importing a project sends the same picture again. Replace the file
    // that already lives at that path instead of filling the shelf with
    // duplicates that the member then has to clean up.
    const samePath = rows.find(
      (row) => row.kind === args.kind && (row.path ?? row.name) === path,
    );
    if (samePath) {
      if (samePath.storageId) await ctx.storage.delete(samePath.storageId);
      await ctx.db.patch(samePath._id, {
        url,
        storageId: args.storageId,
        name,
        path,
        width:
          args.width && args.width > 0
            ? Math.min(20_000, Math.round(args.width))
            : samePath.width,
        height:
          args.height && args.height > 0
            ? Math.min(20_000, Math.round(args.height))
            : samePath.height,
        updatedAt: Date.now(),
      });
      return {
        _id: samePath._id,
        kind: samePath.kind,
        url,
        name,
        path,
        width: samePath.width,
        height: samePath.height,
      };
    }
    if (rows.length >= MAX_ASSETS_PER_PROFILE) {
      throw new Error(
        `Your file shelf is full (${MAX_ASSETS_PER_PROFILE} files). Delete a few pictures or fonts you no longer use.`,
      );
    }

    const total = rows.reduce((sum, row) => sum + (row.content?.length ?? 0), 0);
    if (total > MAX_PROJECT_CHARS) {
      throw new Error(
        "Your project is larger than the storage limit. Remove a file you no longer need.",
      );
    }
    const width = args.width && args.width > 0 ? Math.min(20_000, Math.round(args.width)) : undefined;
    const height = args.height && args.height > 0 ? Math.min(20_000, Math.round(args.height)) : undefined;
    const assetId = await ctx.db.insert("profileAssets", {
      profileId: me._id,
      kind: args.kind,
      url,
      storageId: args.storageId,
      name,
      path,
      width,
      height,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    return { _id: assetId, kind: args.kind, url, name, width, height };
  },
});

/**
 * Saves imported project files in one transaction.
 *
 * Re-importing the same path replaces that file's text instead of adding a
 * duplicate, so a member can fix a stylesheet and upload it again without
 * ending up with two copies fighting over the same name.
 */
export const saveCode = mutation({
  args: {
    files: v.array(
      v.object({
        name: v.string(),
        path: v.string(),
        kind: codeKind,
        content: v.string(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `code-import:${me._id}`, 60, 60 * 60 * 1000);
    if (!args.files.length) throw new Error("There were no code files to save.");
    if (args.files.length > MAX_CODE_FILES) {
      throw new Error(
        `A project can hold ${MAX_CODE_FILES} code files. Split it into smaller projects.`,
      );
    }

    const rows = await ctx.db
      .query("profileAssets")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .collect();
    const codeRows = rows.filter((row) => CODE_KINDS.includes(row.kind as CodeKind));
    const incomingPaths = new Set<string>();

    const prepared = args.files.map((file) => {
      const path = cleanPath(file.path, file.name);
      const expected = kindForPath(path);
      const kind = expected ?? file.kind;
      if (!expected) {
        throw new Error(
          `“${path}” needs a .html, .css or .js extension so the profile knows how to read it.`,
        );
      }
      if (kind !== file.kind) {
        throw new Error(
          `“${path}” is a ${kind.toUpperCase()} file but was sent as ${file.kind.toUpperCase()}.`,
        );
      }
      incomingPaths.add(path);
      if (file.content.length > MAX_CODE_FILE_CHARS) {
        throw new Error(
          `“${path}” is larger than ${Math.round(MAX_CODE_FILE_CHARS / 1000)}k characters. Minify it or split it up.`,
        );
      }
      return {
        path,
        kind,
        name: file.name.trim().slice(0, 80) || path,
        content: file.content,
      };
    });

    const keptChars =
      codeRows
        .filter((row) => !incomingPaths.has(row.path ?? ""))
        .reduce((sum, row) => sum + (row.content?.length ?? 0), 0) +
      prepared.reduce((sum, file) => sum + file.content.length, 0);
    if (keptChars > MAX_PROJECT_CHARS) {
      throw new Error(
        `That project is over the ${Math.round(MAX_PROJECT_CHARS / 1000)}k character limit. Remove a file or minify the CSS.`,
      );
    }
    if (codeRows.length + prepared.length > MAX_CODE_FILES) {
      throw new Error(
        `A project can hold ${MAX_CODE_FILES} code files. Delete a file you no longer need first.`,
      );
    }
    const saved: {
      path: string;
      kind: CodeKind;
      name: string;
      _id: Id<"profileAssets">;
    }[] = [];
    let inserted = 0;
    for (const file of prepared) {
      const existing = codeRows.find((row) => (row.path ?? row.name) === file.path);
      if (existing) {
        await ctx.db.patch(existing._id, {
          name: file.name,
          content: file.content,
          size: file.content.length,
          updatedAt: Date.now(),
        });
        saved.push({ path: file.path, kind: file.kind, name: file.name, _id: existing._id });
        continue;
      }
      if (rows.length + inserted >= MAX_ASSETS_PER_PROFILE) {
        throw new Error(
          `Your file shelf is full (${MAX_ASSETS_PER_PROFILE} files). Delete a file you no longer need.`,
        );
      }
      inserted += 1;
      const id = await ctx.db.insert("profileAssets", {
        profileId: me._id,
        kind: file.kind,
        url: "",
        name: file.name,
        path: file.path,
        content: file.content,
        size: file.content.length,
        entry: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      saved.push({ path: file.path, kind: file.kind, name: file.name, _id: id });
    }

    // A project always has exactly one HTML entry point. The first HTML file
    // becomes it when nothing is marked yet; an explicit choice is kept.
    const after = await ctx.db
      .query("profileAssets")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .collect();
    const htmlRows = after.filter((row) => row.kind === "html");
    const marked = htmlRows.filter((row) => row.entry);
    if (marked.length === 0) {
      const first =
        saved.find((file) => file.kind === "html")?.path ?? htmlRows[0]?.path;
      const row = htmlRows.find((entry) => (entry.path ?? entry.name) === first);
      if (row) await ctx.db.patch(row._id, { entry: true });
    } else if (marked.length > 1) {
      for (const row of marked.slice(1)) await ctx.db.patch(row._id, { entry: false });
    }

    return saved;
  },
});

/** Marks the HTML file a project starts from. */
export const setEntry = mutation({
  args: { assetId: v.id("profileAssets") },
  handler: async (ctx, { assetId }) => {
    const me = await requireProfile(ctx);
    const asset = await ctx.db.get(assetId);
    if (!asset) throw new Error("That file is no longer on your shelf.");
    if (asset.profileId !== me._id) throw new Error("That file belongs to another member.");
    if (asset.kind !== "html") throw new Error("Only an HTML file can be a project's entry point.");
    const rows = await ctx.db
      .query("profileAssets")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .collect();
    for (const row of rows) {
      if (row.kind === "html" && row.entry && row._id !== assetId) {
        await ctx.db.patch(row._id, { entry: false });
      }
    }
    await ctx.db.patch(assetId, { entry: true, updatedAt: Date.now() });
    return { path: asset.path ?? asset.name };
  },
});

/**
 * Replaces a file's content (a new picture upload or new code text) or its
 * display name without touching the rest of the project.
 */
export const replace = mutation({
  args: {
    assetId: v.id("profileAssets"),
    name: v.optional(v.string()),
    content: v.optional(v.string()),
    storageId: v.optional(v.id("_storage")),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    const asset = await ctx.db.get(args.assetId);
    if (!asset) throw new Error("That file is no longer on your shelf.");
    if (asset.profileId !== me._id) throw new Error("That file belongs to another member.");
    const patch: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.name !== undefined) {
      patch.name = String(args.name).trim().slice(0, 80) || asset.name;
    }
    if (args.content !== undefined) {
      if (!CODE_KINDS.includes(asset.kind as CodeKind)) {
        throw new Error("Only HTML, CSS and JavaScript files hold code text.");
      }
      if (args.content.length > MAX_CODE_FILE_CHARS) {
        throw new Error(
          `That file is larger than ${Math.round(MAX_CODE_FILE_CHARS / 1000)}k characters.`,
        );
      }
      const rows = await ctx.db
        .query("profileAssets")
        .withIndex("by_profile", (q) => q.eq("profileId", me._id))
        .collect();
      const total =
        rows
          .filter((row) => row._id !== asset._id)
          .reduce((sum, row) => sum + (row.content?.length ?? 0), 0) + args.content.length;
      if (total > MAX_PROJECT_CHARS) {
        throw new Error(
          `That would put your project over the ${Math.round(MAX_PROJECT_CHARS / 1000)}k character limit.`,
        );
      }
      patch.content = args.content;
      patch.size = args.content.length;
    }
    if (args.storageId) {
      if (!["image", "font"].includes(asset.kind)) {
        throw new Error("Code files are replaced by their text, not by a file upload.");
      }
      const url = await ctx.storage.getUrl(args.storageId);
      if (!url) throw new Error("That upload could not be read back from storage.");
      if (asset.storageId) await ctx.storage.delete(asset.storageId);
      patch.storageId = args.storageId;
      patch.url = url;
      if (args.width) patch.width = Math.min(20_000, Math.round(args.width));
      if (args.height) patch.height = Math.min(20_000, Math.round(args.height));
    }
    await ctx.db.patch(args.assetId, patch);

    // A replaced picture gets a new storage URL. Every piece of code that
    // pointed at the old file — the saved project files and the profile that
    // is live right now — has to follow it, or the picture would simply
    // disappear from the design.
    const nextUrl = typeof patch.url === "string" ? patch.url : "";
    const oldUrl = asset.url;
    if (args.storageId && oldUrl && nextUrl && oldUrl !== nextUrl) {
      const rows = await ctx.db
        .query("profileAssets")
        .withIndex("by_profile", (q) => q.eq("profileId", me._id))
        .collect();
      for (const row of rows) {
        if (row._id === asset._id || !row.content?.includes(oldUrl)) continue;
        const content = row.content.split(oldUrl).join(nextUrl);
        await ctx.db.patch(row._id, {
          content,
          size: content.length,
          updatedAt: Date.now(),
        });
      }
      const settings = normalizeSettings(me.themeSettings ?? defaultSettings());
      const customHtml = settings.customHtml.split(oldUrl).join(nextUrl);
      const advancedCss = settings.advancedCss.split(oldUrl).join(nextUrl);
      const customJs = (settings.customJs ?? "").split(oldUrl).join(nextUrl);
      if (
        customHtml !== settings.customHtml ||
        advancedCss !== settings.advancedCss ||
        customJs !== (settings.customJs ?? "")
      ) {
        settings.customHtml = customHtml;
        settings.advancedCss = advancedCss;
        settings.customJs = customJs;
        await ctx.db.patch(me._id, {
          themeSettings: settings,
          themeCss: buildThemeCss(settings, settings.advancedCss),
        });
      }
    }
    return { updated: true };
  },
});

export const remove = mutation({
  args: { assetId: v.id("profileAssets") },
  handler: async (ctx, { assetId }) => {
    const me = await requireProfile(ctx);
    const asset = await ctx.db.get(assetId);
    if (!asset) return { removed: false };
    if (asset.profileId !== me._id) {
      throw new Error("That file belongs to another member.");
    }
    if (asset.storageId) {
      await ctx.storage.delete(asset.storageId);
    }
    await ctx.db.delete(assetId);
    // A project without an entry point cannot be applied; promote the next
    // HTML file so removing one file never strands the rest.
    if (asset.kind === "html" && asset.entry) {
      const remaining = await ctx.db
        .query("profileAssets")
        .withIndex("by_profile", (q) => q.eq("profileId", me._id))
        .collect();
      const next = remaining
        .filter((row) => row.kind === "html")
        .sort((a, b) => (a.path ?? a.name).localeCompare(b.path ?? b.name))[0];
      if (next) await ctx.db.patch(next._id, { entry: true });
    }
    return { removed: true };
  },
});
