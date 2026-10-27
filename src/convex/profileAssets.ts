import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { currentProfile, rateLimit, requireProfile } from "./lib/util";

/**
 * The member's own asset shelf for custom profile code.
 *
 * Uploaded files can be referenced from HTML and CSS by their persistent
 * Convex storage URL. Registering the file here is what makes it show up in
 * the editor's library — and what lets the member delete it again.
 */

const MAX_ASSETS_PER_PROFILE = 80;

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
      width: row.width,
      height: row.height,
      createdAt: row.createdAt,
    }));
  },
});

export const register = mutation({
  args: {
    storageId: v.id("_storage"),
    name: v.string(),
    kind: v.union(v.literal("image"), v.literal("font")),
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
        width: existing.width,
        height: existing.height,
      };
    }
    if (rows.length >= MAX_ASSETS_PER_PROFILE) {
      throw new Error(
        `Your asset shelf is full (${MAX_ASSETS_PER_PROFILE} files). Delete a few pictures or fonts you no longer use.`,
      );
    }

    const name = args.name.trim().slice(0, 80) || "upload";
    const width = args.width && args.width > 0 ? Math.min(20_000, Math.round(args.width)) : undefined;
    const height = args.height && args.height > 0 ? Math.min(20_000, Math.round(args.height)) : undefined;
    const assetId = await ctx.db.insert("profileAssets", {
      profileId: me._id,
      kind: args.kind,
      url,
      storageId: args.storageId,
      name,
      width,
      height,
      createdAt: Date.now(),
    });
    return { _id: assetId, kind: args.kind, url, name, width, height };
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
    return { removed: true };
  },
});
