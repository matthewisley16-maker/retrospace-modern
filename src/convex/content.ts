import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  clean,
  cleanLine,
  currentProfile,
  findByHandle,
  rateLimit,
  requireProfile,
} from "./lib/util";
import { publicCard } from "./profiles";

/* ------------------------------- blogs ------------------------------- */

export const blogs = query({
  args: { handle: v.optional(v.string()), limit: v.optional(v.number()) },
  handler: async (ctx, { handle, limit }) => {
    let rows;
    if (handle) {
      const profile = await findByHandle(ctx, handle);
      if (!profile) return [];
      rows = await ctx.db
        .query("blogPosts")
        .withIndex("by_author", (q) => q.eq("authorProfileId", profile._id))
        .order("desc")
        .take(Math.min(40, limit ?? 20));
    } else {
      rows = await ctx.db
        .query("blogPosts")
        .withIndex("by_created")
        .order("desc")
        .take(Math.min(40, limit ?? 20));
    }
    const out = [];
    for (const row of rows) {
      const author = await ctx.db.get(row.authorProfileId);
      const comments = await ctx.db
        .query("blogComments")
        .withIndex("by_post", (q) => q.eq("postId", row._id))
        .collect();
      out.push({
        _id: row._id,
        title: row.title,
        body: row.body,
        mood: row.mood,
        createdAt: row.createdAt,
        commentCount: comments.length,
        author: author ? publicCard(author) : null,
      });
    }
    return out;
  },
});

export const blogPost = query({
  args: { postId: v.id("blogPosts") },
  handler: async (ctx, { postId }) => {
    const post = await ctx.db.get(postId);
    if (!post) return null;
    const author = await ctx.db.get(post.authorProfileId);
    const rows = await ctx.db
      .query("blogComments")
      .withIndex("by_post", (q) => q.eq("postId", postId))
      .order("asc")
      .take(80);
    const comments = [];
    for (const row of rows) {
      const commentAuthor = await ctx.db.get(row.authorProfileId);
      comments.push({
        _id: row._id,
        body: row.body,
        createdAt: row.createdAt,
        author: commentAuthor ? publicCard(commentAuthor) : null,
      });
    }
    return {
      post: {
        _id: post._id,
        title: post.title,
        body: post.body,
        mood: post.mood,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      },
      author: author ? publicCard(author) : null,
      comments,
    };
  },
});

export const addBlogPost = mutation({
  args: { title: v.string(), body: v.string(), mood: v.optional(v.string()) },
  handler: async (ctx, { title, body, mood }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `blog:${me._id}`, 10, 60 * 60 * 1000);
    const cleanTitle = cleanLine(title, 120);
    const cleanBody = clean(body, 12000);
    if (cleanTitle.length < 3) throw new Error("Blog posts need a title.");
    if (cleanBody.length < 10) throw new Error("Write a bit more than that.");
    const now = Date.now();
    const id = await ctx.db.insert("blogPosts", {
      authorProfileId: me._id,
      title: cleanTitle,
      body: cleanBody,
      mood: cleanLine(mood ?? "general", 24) || "general",
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.patch(me._id, { lastActiveAt: now });
    return id;
  },
});

export const removeBlogPost = mutation({
  args: { postId: v.id("blogPosts") },
  handler: async (ctx, { postId }) => {
    const me = await requireProfile(ctx);
    const post = await ctx.db.get(postId);
    if (!post) return false;
    if (post.authorProfileId !== me._id) throw new Error("That blog isn't yours.");
    const comments = await ctx.db
      .query("blogComments")
      .withIndex("by_post", (q) => q.eq("postId", postId))
      .collect();
    for (const row of comments) await ctx.db.delete(row._id);
    await ctx.db.delete(postId);
    return true;
  },
});

export const addBlogComment = mutation({
  args: { postId: v.id("blogPosts"), body: v.string() },
  handler: async (ctx, { postId, body }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `blog-comment:${me._id}`, 40, 60 * 60 * 1000);
    const post = await ctx.db.get(postId);
    if (!post) throw new Error("That blog post is gone.");
    const text = clean(body, 2000);
    if (text.length < 2) throw new Error("Write a comment first.");
    const id = await ctx.db.insert("blogComments", {
      postId,
      authorProfileId: me._id,
      body: text,
      createdAt: Date.now(),
    });
    return id;
  },
});

/* ------------------------------- groups ------------------------------ */

export const groups = query({
  args: { term: v.optional(v.string()), category: v.optional(v.string()) },
  handler: async (ctx, { term, category }) => {
    const rows = await ctx.db.query("groups").withIndex("by_created").order("desc").take(60);
    const needle = (term ?? "").trim().toLowerCase();
    const filtered = rows.filter((group) => {
      if (category && category !== "all" && group.category !== category) return false;
      if (!needle) return true;
      return (
        group.name.toLowerCase().includes(needle) ||
        group.tagline.toLowerCase().includes(needle) ||
        group.description.toLowerCase().includes(needle)
      );
    });
    const out = [];
    for (const group of filtered) {
      const owner = await ctx.db.get(group.ownerProfileId);
      out.push({
        _id: group._id,
        name: group.name,
        tagline: group.tagline,
        category: group.category,
        memberCount: group.memberCount,
        createdAt: group.createdAt,
        owner: owner ? publicCard(owner) : null,
      });
    }
    return out;
  },
});

export const group = query({
  args: { groupId: v.id("groups") },
  handler: async (ctx, { groupId }) => {
    const me = await currentProfile(ctx);
    const row = await ctx.db.get(groupId);
    if (!row) return null;
    const owner = await ctx.db.get(row.ownerProfileId);
    const memberRows = await ctx.db
      .query("groupMembers")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .collect();
    const members = [];
    for (const member of memberRows.slice(0, 40)) {
      const profile = await ctx.db.get(member.profileId);
      if (profile) members.push({ ...publicCard(profile), role: member.role });
    }
    const posts = await ctx.db
      .query("groupPosts")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .order("desc")
      .take(40);
    const discussions = [];
    for (const post of posts) {
      const author = await ctx.db.get(post.authorProfileId);
      discussions.push({
        _id: post._id,
        subject: post.subject,
        body: post.body,
        createdAt: post.createdAt,
        author: author ? publicCard(author) : null,
      });
    }
    return {
      group: row,
      owner: owner ? publicCard(owner) : null,
      members,
      discussions,
      isMember: me ? memberRows.some((member) => member.profileId === me._id) : false,
      isOwner: Boolean(me && me._id === row.ownerProfileId),
    };
  },
});

export const createGroup = mutation({
  args: {
    name: v.string(),
    tagline: v.string(),
    description: v.string(),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `group-create:${me._id}`, 5, 60 * 60 * 1000);
    const name = cleanLine(args.name, 60);
    if (name.length < 3) throw new Error("Groups need a name (3+ characters).");
    const now = Date.now();
    const groupId = await ctx.db.insert("groups", {
      ownerProfileId: me._id,
      name,
      tagline: cleanLine(args.tagline, 120),
      description: clean(args.description, 3000),
      category: cleanLine(args.category, 30) || "general",
      memberCount: 1,
      createdAt: now,
    });
    await ctx.db.insert("groupMembers", {
      groupId,
      profileId: me._id,
      role: "owner",
      createdAt: now,
    });
    return groupId;
  },
});

export const toggleGroupMembership = mutation({
  args: { groupId: v.id("groups") },
  handler: async (ctx, { groupId }) => {
    const me = await requireProfile(ctx);
    const group = await ctx.db.get(groupId);
    if (!group) throw new Error("That group no longer exists.");
    const members = await ctx.db
      .query("groupMembers")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .collect();
    const mine = members.find((row) => row.profileId === me._id);
    if (mine) {
      if (mine.role === "owner") throw new Error("Owners can't leave their own group.");
      await ctx.db.delete(mine._id);
      await ctx.db.patch(groupId, { memberCount: Math.max(1, group.memberCount - 1) });
      return { joined: false };
    }
    await ctx.db.insert("groupMembers", {
      groupId,
      profileId: me._id,
      role: "member",
      createdAt: Date.now(),
    });
    await ctx.db.patch(groupId, { memberCount: group.memberCount + 1 });
    return { joined: true };
  },
});

export const addGroupPost = mutation({
  args: { groupId: v.id("groups"), subject: v.string(), body: v.string() },
  handler: async (ctx, { groupId, subject, body }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `group-post:${me._id}`, 30, 60 * 60 * 1000);
    const members = await ctx.db
      .query("groupMembers")
      .withIndex("by_group", (q) => q.eq("groupId", groupId))
      .collect();
    if (!members.some((row) => row.profileId === me._id)) {
      throw new Error("Join the group before posting.");
    }
    const cleanSubject = cleanLine(subject, 120);
    const cleanBody = clean(body, 4000);
    if (cleanSubject.length < 3 || cleanBody.length < 3) {
      throw new Error("Discussions need a subject and a body.");
    }
    const id = await ctx.db.insert("groupPosts", {
      groupId,
      authorProfileId: me._id,
      subject: cleanSubject,
      body: cleanBody,
      createdAt: Date.now(),
    });
    return id;
  },
});

/* ------------------------------- events ------------------------------ */

export const events = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    const rows = await ctx.db.query("events").withIndex("by_starts").take(60);
    const out = [];
    for (const event of rows) {
      const host = await ctx.db.get(event.hostProfileId);
      const attendees = await ctx.db
        .query("eventAttendees")
        .withIndex("by_event", (q) => q.eq("eventId", event._id))
        .collect();
      out.push({
        _id: event._id,
        title: event.title,
        description: event.description,
        location: event.location,
        startsAt: event.startsAt,
        attendeeCount: event.attendeeCount,
        createdAt: event.createdAt,
        host: host ? publicCard(host) : null,
        attending: me ? attendees.some((row) => row.profileId === me._id) : false,
      });
    }
    return out.sort((a, b) => a.startsAt - b.startsAt);
  },
});

export const createEvent = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    location: v.string(),
    startsAt: v.number(),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `event-create:${me._id}`, 10, 60 * 60 * 1000);
    const title = cleanLine(args.title, 90);
    if (title.length < 3) throw new Error("Events need a title.");
    if (!Number.isFinite(args.startsAt)) throw new Error("Pick a date and time.");
    const id = await ctx.db.insert("events", {
      hostProfileId: me._id,
      title,
      description: clean(args.description, 2000),
      location: cleanLine(args.location, 120),
      startsAt: Math.round(args.startsAt),
      createdAt: Date.now(),
      attendeeCount: 1,
    });
    await ctx.db.insert("eventAttendees", {
      eventId: id,
      profileId: me._id,
      createdAt: Date.now(),
    });
    return id;
  },
});

export const toggleEventAttendance = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    const me = await requireProfile(ctx);
    const event = await ctx.db.get(eventId);
    if (!event) throw new Error("That event no longer exists.");
    const rows = await ctx.db
      .query("eventAttendees")
      .withIndex("by_event", (q) => q.eq("eventId", eventId))
      .collect();
    const mine = rows.find((row) => row.profileId === me._id);
    if (mine) {
      await ctx.db.delete(mine._id);
      await ctx.db.patch(eventId, {
        attendeeCount: Math.max(0, event.attendeeCount - 1),
      });
      return { attending: false };
    }
    await ctx.db.insert("eventAttendees", {
      eventId,
      profileId: me._id,
      createdAt: Date.now(),
    });
    await ctx.db.patch(eventId, { attendeeCount: event.attendeeCount + 1 });
    return { attending: true };
  },
});
