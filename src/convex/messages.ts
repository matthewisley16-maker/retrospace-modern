import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import {
  clean,
  cleanLine,
  currentProfile,
  findByHandle,
  isBlockedEitherWay,
  notify,
  rateLimit,
  requireProfile,
  type ReadCtx,
} from "./lib/util";
import { publicCard } from "./profiles";
import { rankRecipients } from "./lib/recipientSearch";

async function decorate(
  ctx: ReadCtx,
  row: Doc<"messages">,
  direction: "in" | "out",
) {
  const other = await ctx.db.get(
    direction === "in" ? row.fromProfileId : row.toProfileId,
  );
  return {
    _id: row._id,
    subject: row.subject,
    body: row.body,
    createdAt: row.createdAt,
    readAt: row.readAt ?? null,
    direction,
    other: other ? publicCard(other) : null,
  };
}

/**
 * The member's real friends, from accepted friendship rows in either
 * direction. Deleted profiles, self and anyone blocked either way are left
 * out, so nothing here can suggest an account that must not be contacted.
 */
async function friendProfiles(
  ctx: ReadCtx,
  me: Doc<"profiles">,
): Promise<Doc<"profiles">[]> {
  const [outgoing, incoming] = await Promise.all([
    ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
      .collect(),
    ctx.db
      .query("friendships")
      .withIndex("by_to", (q) => q.eq("toProfileId", me._id))
      .collect(),
  ]);

  // older rows may only exist in one direction, so both are folded together
  const ids = new Set<Id<"profiles">>();
  for (const row of [...outgoing, ...incoming]) {
    if (row.status !== "accepted") continue;
    const other = row.fromProfileId === me._id ? row.toProfileId : row.fromProfileId;
    if (other !== me._id) ids.add(other);
  }

  const [blockedByMe, blockedMe] = await Promise.all([
    ctx.db
      .query("blocks")
      .withIndex("by_blocker", (q) => q.eq("blockerProfileId", me._id))
      .collect(),
    ctx.db
      .query("blocks")
      .withIndex("by_blocked", (q) => q.eq("blockedProfileId", me._id))
      .collect(),
  ]);
  const blocked = new Set<Id<"profiles">>();
  for (const row of blockedByMe) blocked.add(row.blockedProfileId);
  for (const row of blockedMe) blocked.add(row.blockerProfileId);

  const friends: Doc<"profiles">[] = [];
  for (const id of ids) {
    if (blocked.has(id)) continue;
    const profile = await ctx.db.get(id);
    if (profile) friends.push(profile);
  }
  return friends;
}

/**
 * Live autocomplete for the message composer. Only real friends are returned;
 * results react to friendship changes because this is a Convex query.
 */
export const searchRecipients = query({
  args: { query: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, { query: raw, limit }) => {
    const me = await currentProfile(ctx);
    if (!me) return [];

    const friends = await friendProfiles(ctx, me);
    return rankRecipients(friends, raw, limit ?? 12).map((profile) => ({
      _id: profile._id,
      handle: profile.handle,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl ?? "",
    }));
  },
});

export const inbox = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return { items: [], unread: 0 };
    const rows = await ctx.db
      .query("messages")
      .withIndex("by_to", (q) => q.eq("toProfileId", me._id))
      .order("desc")
      .take(60);
    const visible = rows.filter((row) => !row.deletedByRecipient);
    const items = [];
    for (const row of visible) items.push(await decorate(ctx, row, "in"));
    return {
      items,
      unread: visible.filter((row) => !row.readAt).length,
    };
  },
});

export const sent = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return { items: [] };
    const rows = await ctx.db
      .query("messages")
      .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
      .order("desc")
      .take(60);
    const items = [];
    for (const row of rows.filter((entry) => !entry.deletedBySender)) {
      items.push(await decorate(ctx, row, "out"));
    }
    return { items };
  },
});

export const thread = query({
  args: { messageId: v.id("messages") },
  handler: async (ctx, { messageId }) => {
    const me = await currentProfile(ctx);
    if (!me) return null;
    const row = await ctx.db.get(messageId);
    if (!row) return null;
    const isRecipient = row.toProfileId === me._id;
    const isSender = row.fromProfileId === me._id;
    if (!isRecipient && !isSender) return null; // private messages stay private
    return await decorate(ctx, row, isRecipient ? "in" : "out");
  },
});

export const markRead = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, { messageId }) => {
    const me = await requireProfile(ctx);
    const row = await ctx.db.get(messageId);
    if (!row || row.toProfileId !== me._id) return false;
    if (!row.readAt) await ctx.db.patch(messageId, { readAt: Date.now() });
    return true;
  },
});

export const send = mutation({
  args: {
    // the composer sends the picked account's id; `toHandle` stays for typed
    // usernames, including replies to people who are not friends
    toProfileId: v.optional(v.id("profiles")),
    toHandle: v.optional(v.string()),
    subject: v.string(),
    body: v.string(),
  },
  handler: async (ctx, { toProfileId, toHandle, subject, body }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `message:${me._id}`, 40, 60 * 60 * 1000);
    const target = toProfileId
      ? await ctx.db.get(toProfileId)
      : toHandle
        ? await findByHandle(ctx, toHandle)
        : null;
    if (!target) throw new Error("We couldn't find that member.");
    if (target._id === me._id) throw new Error("You can't mail yourself. Write it down.");
    if (await isBlockedEitherWay(ctx, me._id, target._id)) {
      throw new Error("You can't message this member.");
    }
    const cleanSubject = cleanLine(subject, 90) || "(no subject)";
    const cleanBody = clean(body, 4000);
    if (cleanBody.length < 2) throw new Error("Write a message first.");

    const id = await ctx.db.insert("messages", {
      fromProfileId: me._id,
      toProfileId: target._id,
      subject: cleanSubject,
      body: cleanBody,
      deletedBySender: false,
      deletedByRecipient: false,
      createdAt: Date.now(),
    });
    await notify(ctx, {
      profileId: target._id,
      kind: "message",
      text: `${me.displayName} sent you a message: ${cleanSubject}`,
      href: "/messages",
      actorProfileId: me._id,
    });
    await ctx.db.patch(me._id, { lastActiveAt: Date.now() });
    return id;
  },
});

export const remove = mutation({
  args: { messageId: v.id("messages"), box: v.union(v.literal("in"), v.literal("out")) },
  handler: async (ctx, { messageId, box }) => {
    const me = await requireProfile(ctx);
    const row = await ctx.db.get(messageId);
    if (!row) return false;
    if (box === "in") {
      if (row.toProfileId !== me._id) throw new Error("That's not your mail.");
      await ctx.db.patch(messageId, { deletedByRecipient: true });
    } else {
      if (row.fromProfileId !== me._id) throw new Error("That's not your mail.");
      await ctx.db.patch(messageId, { deletedBySender: true });
    }
    return true;
  },
});

/** Everyone you can start a new message with (friends by default). */
export const recipients = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return [];
    const friends = await friendProfiles(ctx, me);
    return friends
      .sort((a, b) => a.displayName.localeCompare(b.displayName))
      .map((profile) => publicCard(profile));
  },
});
