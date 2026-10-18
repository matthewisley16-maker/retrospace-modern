import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { currentProfile, rateLimit } from "./lib/util";

export const viewer = internalQuery({
  args: {},
  handler: async (ctx) => {
    const profile = await currentProfile(ctx);
    if (!profile) return null;
    return {
      _id: profile._id,
      handle: profile.handle,
      displayName: profile.displayName,
      themeSettings: profile.themeSettings ?? null,
      themeCss: profile.themeCss ?? "",
    };
  },
});

export const noteCall = internalMutation({
  args: { profileId: v.id("profiles"), kind: v.string() },
  handler: async (ctx, { profileId, kind }) => {
    await rateLimit(ctx, `ai:${kind}:${profileId}`, 40, 60 * 60 * 1000);
    return true;
  },
});

export const log = internalMutation({
  args: {
    profileId: v.id("profiles"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
  },
  handler: async (ctx, { profileId, role, content }) => {
    await ctx.db.insert("aiMessages", {
      profileId,
      role,
      content: content.slice(0, 4000),
      createdAt: Date.now(),
    });
    const rows = await ctx.db
      .query("aiMessages")
      .withIndex("by_profile", (q) => q.eq("profileId", profileId))
      .collect();
    if (rows.length > 60) {
      const oldest = rows.sort((a, b) => a.createdAt - b.createdAt).slice(0, rows.length - 60);
      for (const row of oldest) await ctx.db.delete(row._id);
    }
    return true;
  },
});

/** Restores a previous version of the assistant conversation. */
export const history = internalQuery({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const rows = await ctx.db
      .query("aiMessages")
      .withIndex("by_profile", (q) => q.eq("profileId", profileId))
      .order("desc")
      .take(12);
    return rows.reverse().map((row) => ({ role: row.role, content: row.content }));
  },
});
