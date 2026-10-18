import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import {
  clean,
  cleanLine,
  currentProfile,
  findByHandle,
  isBlockedEitherWay,
  notify,
  rateLimit,
  requireProfile,
} from "./lib/util";
import { DEFAULT_PRIVACY, publicCard } from "./profiles";

async function areFriends(
  ctx: Parameters<typeof currentProfile>[0],
  a: Id<"profiles">,
  b: Id<"profiles">,
) {
  const rows = await ctx.db
    .query("friendships")
    .withIndex("by_from", (q) => q.eq("fromProfileId", a))
    .collect();
  return rows.some((row) => row.toProfileId === b && row.status === "accepted");
}

/* ----------------------------- comments ----------------------------- */

export const comments = query({
  args: { handle: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, { handle, limit }) => {
    const profile = await findByHandle(ctx, handle);
    if (!profile) return [];
    const viewer = await currentProfile(ctx);
    const privacy = profile.privacy ?? DEFAULT_PRIVACY;
    const isOwner = Boolean(viewer && viewer._id === profile._id);
    const friends = viewer && !isOwner
      ? await areFriends(ctx, profile._id, viewer._id)
      : false;
    if (!privacy.allowComments && !isOwner) return [];
    if (privacy.commentsFriendsOnly && !friends && !isOwner) return [];

    const rows = await ctx.db
      .query("comments")
      .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
      .order("desc")
      .take(Math.min(60, limit ?? 30));

    const out = [];
    for (const row of rows) {
      if (await isBlockedEitherWay(ctx, profile._id, row.authorProfileId).catch(() => false)) {
        continue;
      }
      const author = await ctx.db.get(row.authorProfileId);
      out.push({
        _id: row._id,
        body: row.body,
        createdAt: row.createdAt,
        parentId: row.parentId ?? null,
        author: author ? publicCard(author) : null,
      });
    }
    return out;
  },
});

export const addComment = mutation({
  args: {
    handle: v.string(),
    body: v.string(),
    parentId: v.optional(v.id("comments")),
  },
  handler: async (ctx, { handle, body, parentId }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `comment:${me._id}`, 30, 60 * 60 * 1000);
    const target = await findByHandle(ctx, handle);
    if (!target) throw new Error("That profile no longer exists.");
    if (await isBlockedEitherWay(ctx, me._id, target._id)) {
      throw new Error("You can't comment on this profile.");
    }
    const privacy = target.privacy ?? DEFAULT_PRIVACY;
    const isOwner = target._id === me._id;
    if (!privacy.allowComments && !isOwner) {
      throw new Error(`${target.displayName} has comments turned off.`);
    }
    if (privacy.commentsFriendsOnly && !isOwner) {
      const friends = await areFriends(ctx, target._id, me._id);
      if (!friends) throw new Error("Only friends can comment on this profile.");
    }
    const text = clean(body, 1200);
    if (text.length < 2) throw new Error("Write something before posting.");

    const id = await ctx.db.insert("comments", {
      profileId: target._id,
      authorProfileId: me._id,
      body: text,
      parentId,
      createdAt: Date.now(),
    });
    await notify(ctx, {
      profileId: target._id,
      kind: "comment",
      text: `${me.displayName} left a comment on your profile.`,
      href: `/profile/${target.handle}`,
      actorProfileId: me._id,
    });
    await ctx.db.patch(me._id, { lastActiveAt: Date.now() });
    return id;
  },
});

export const removeComment = mutation({
  args: { commentId: v.id("comments") },
  handler: async (ctx, { commentId }) => {
    const me = await requireProfile(ctx);
    const comment = await ctx.db.get(commentId);
    if (!comment) return false;
    const isAuthor = comment.authorProfileId === me._id;
    const isWallOwner = comment.profileId === me._id;
    if (!isAuthor && !isWallOwner) {
      throw new Error("You can only delete your own comments.");
    }
    const replies = await ctx.db
      .query("comments")
      .withIndex("by_profile", (q) => q.eq("profileId", comment.profileId))
      .collect();
    for (const reply of replies) {
      if (reply.parentId === commentId) await ctx.db.delete(reply._id);
    }
    await ctx.db.delete(commentId);
    return true;
  },
});

/* --------------------------- testimonials --------------------------- */

export const testimonials = query({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    const profile = await findByHandle(ctx, handle);
    if (!profile) return [];
    const viewer = await currentProfile(ctx);
    const isOwner = Boolean(viewer && viewer._id === profile._id);
    const privacy = profile.privacy ?? DEFAULT_PRIVACY;
    if (!privacy.showTestimonials && !isOwner) return [];
    const rows = await ctx.db
      .query("testimonials")
      .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
      .order("desc")
      .take(30);
    const out = [];
    for (const row of rows) {
      if (!row.approved && !isOwner && row.authorProfileId !== viewer?._id) continue;
      const author = await ctx.db.get(row.authorProfileId);
      out.push({
        _id: row._id,
        body: row.body,
        approved: row.approved,
        createdAt: row.createdAt,
        author: author ? publicCard(author) : null,
      });
    }
    return out;
  },
});

export const addTestimonial = mutation({
  args: { handle: v.string(), body: v.string() },
  handler: async (ctx, { handle, body }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `testimonial:${me._id}`, 12, 60 * 60 * 1000);
    const target = await findByHandle(ctx, handle);
    if (!target) throw new Error("That profile no longer exists.");
    if (target._id === me._id) throw new Error("Write about someone else.");
    if (await isBlockedEitherWay(ctx, me._id, target._id)) {
      throw new Error("You can't leave a testimonial here.");
    }
    const text = clean(body, 1500);
    if (text.length < 10) throw new Error("Testimonials need at least 10 characters.");
    const id = await ctx.db.insert("testimonials", {
      profileId: target._id,
      authorProfileId: me._id,
      body: text,
      approved: false,
      createdAt: Date.now(),
    });
    await notify(ctx, {
      profileId: target._id,
      kind: "testimonial",
      text: `${me.displayName} wrote you a testimonial. Approve it to show it off.`,
      href: `/profile/${target.handle}`,
      actorProfileId: me._id,
    });
    return id;
  },
});

export const approveTestimonial = mutation({
  args: { testimonialId: v.id("testimonials"), approved: v.boolean() },
  handler: async (ctx, { testimonialId, approved }) => {
    const me = await requireProfile(ctx);
    const row = await ctx.db.get(testimonialId);
    if (!row) return false;
    if (row.profileId !== me._id) throw new Error("Only the profile owner can do that.");
    await ctx.db.patch(testimonialId, { approved });
    return true;
  },
});

export const removeTestimonial = mutation({
  args: { testimonialId: v.id("testimonials") },
  handler: async (ctx, { testimonialId }) => {
    const me = await requireProfile(ctx);
    const row = await ctx.db.get(testimonialId);
    if (!row) return false;
    if (row.profileId !== me._id && row.authorProfileId !== me._id) {
      throw new Error("You can't delete that testimonial.");
    }
    await ctx.db.delete(testimonialId);
    return true;
  },
});

/* ----------------------------- bulletins ---------------------------- */

export const bulletins = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const viewer = await currentProfile(ctx);
    const friendIds = new Set<string>();
    if (viewer) {
      const rows = await ctx.db
        .query("friendships")
        .withIndex("by_from", (q) => q.eq("fromProfileId", viewer._id))
        .collect();
      for (const row of rows) {
        if (row.status === "accepted") friendIds.add(String(row.toProfileId));
      }
    }

    const rows = await ctx.db
      .query("bulletins")
      .withIndex("by_created")
      .order("desc")
      .take(Math.min(60, limit ?? 40));
    const out = [];
    for (const row of rows) {
      if (row.visibility === "friends") {
        const isAuthor = viewer && row.authorProfileId === viewer._id;
        if (!isAuthor && !friendIds.has(String(row.authorProfileId))) continue;
      }
      const author = await ctx.db.get(row.authorProfileId);
      out.push({
        _id: row._id,
        title: row.title,
        body: row.body,
        mood: row.mood,
        visibility: row.visibility ?? "public",
        createdAt: row.createdAt,
        author: author ? publicCard(author) : null,
      });
    }
    return out;
  },
});

export const addBulletin = mutation({
  args: {
    title: v.string(),
    body: v.string(),
    mood: v.optional(v.string()),
    visibility: v.optional(v.string()),
  },
  handler: async (ctx, { title, body, mood, visibility }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `bulletin:${me._id}`, 10, 60 * 60 * 1000);
    const cleanTitle = cleanLine(title, 90);
    const cleanBody = clean(body, 2000);
    if (cleanTitle.length < 3) throw new Error("Give your bulletin a real title.");
    if (cleanBody.length < 3) throw new Error("Bulletins need a body.");
    const id = await ctx.db.insert("bulletins", {
      authorProfileId: me._id,
      title: cleanTitle,
      body: cleanBody,
      mood: cleanLine(mood ?? "general", 24) || "general",
      visibility: visibility === "friends" ? "friends" : "public",
      createdAt: Date.now(),
    });
    const rows = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
      .collect();
    for (const row of rows.filter((entry) => entry.status === "accepted")) {
      await notify(ctx, {
        profileId: row.toProfileId,
        kind: "bulletin",
        text: `${me.displayName} posted a bulletin: ${cleanTitle}`,
        href: "/bulletins",
        actorProfileId: me._id,
      });
    }
    await ctx.db.patch(me._id, { lastActiveAt: Date.now() });
    return id;
  },
});

export const removeBulletin = mutation({
  args: { bulletinId: v.id("bulletins") },
  handler: async (ctx, { bulletinId }) => {
    const me = await requireProfile(ctx);
    const row = await ctx.db.get(bulletinId);
    if (!row) return false;
    if (row.authorProfileId !== me._id) throw new Error("That bulletin isn't yours.");
    await ctx.db.delete(bulletinId);
    return true;
  },
});

/* -------------------------- notifications --------------------------- */

export const notifications = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return { items: [], unread: 0 };
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .order("desc")
      .take(40);
    return {
      unread: rows.filter((row) => !row.readAt).length,
      items: rows,
    };
  },
});

export const unreadCount = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return 0;
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .collect();
    return rows.filter((row) => !row.readAt).length;
  },
});

export const markNotificationsRead = mutation({
  args: {},
  handler: async (ctx) => {
    const me = await requireProfile(ctx);
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .collect();
    const now = Date.now();
    for (const row of rows) {
      if (!row.readAt) await ctx.db.patch(row._id, { readAt: now });
    }
    return true;
  },
});

/* ----------------------------- reporting ---------------------------- */

export const report = mutation({
  args: {
    targetKind: v.union(
      v.literal("profile"),
      v.literal("theme"),
      v.literal("comment"),
      v.literal("message"),
      v.literal("bulletin"),
    ),
    targetId: v.string(),
    reason: v.string(),
  },
  handler: async (ctx, { targetKind, targetId, reason }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `report:${me._id}`, 15, 60 * 60 * 1000);
    const text = clean(reason, 500);
    if (text.length < 5) throw new Error("Tell us what's wrong (5+ characters).");
    await ctx.db.insert("reports", {
      reporterProfileId: me._id,
      targetKind,
      targetId: targetId.slice(0, 120),
      reason: text,
      resolved: false,
      createdAt: Date.now(),
    });
    return true;
  },
});

export const moderationQueue = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return { allowed: false, items: [] };
    const rows = await ctx.db
      .query("reports")
      .withIndex("by_created")
      .order("desc")
      .take(60);
    const items = [];
    for (const row of rows) {
      const reporter = await ctx.db.get(row.reporterProfileId);
      items.push({
        ...row,
        reporter: reporter
          ? { handle: reporter.handle, displayName: reporter.displayName }
          : null,
      });
    }
    return { allowed: true, items };
  },
});

export const resolveReport = mutation({
  args: { reportId: v.id("reports"), resolved: v.boolean() },
  handler: async (ctx, { reportId, resolved }) => {
    // community moderation: any signed-in member can close a report
    await requireProfile(ctx);
    await ctx.db.patch(reportId, { resolved });
    return true;
  },
});

/** Compact counts for the header of the signed-in member. */
export const badges = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return { notifications: 0, messages: 0, friendRequests: 0 };
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .collect();
    const inbox = await ctx.db
      .query("messages")
      .withIndex("by_to", (q) => q.eq("toProfileId", me._id))
      .collect();
    const friendshipRows = await ctx.db.query("friendships").collect();
    return {
      notifications: notifications.filter((row) => !row.readAt).length,
      messages: inbox.filter((row) => !row.readAt && !row.deletedByRecipient).length,
      friendRequests: friendshipRows.filter(
        (row) => row.status === "pending" && row.toProfileId === me._id,
      ).length,
    };
  },
});
