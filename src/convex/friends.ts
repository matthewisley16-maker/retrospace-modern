import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import {
  currentProfile,
  findByHandle,
  isBlockedEitherWay,
  notify,
  rateLimit,
  requireProfile,
  type ReadCtx,
} from "./lib/util";
import { DEFAULT_PRIVACY, publicCard } from "./profiles";

async function friendshipFrom(ctx: ReadCtx, fromId: Id<"profiles">, toId: Id<"profiles">) {
  const rows = await ctx.db
    .query("friendships")
    .withIndex("by_from", (q) => q.eq("fromProfileId", fromId))
    .collect();
  return rows.find((row) => row.toProfileId === toId) ?? null;
}

async function acceptedFriends(ctx: ReadCtx, profileId: Id<"profiles">) {
  const rows = await ctx.db
    .query("friendships")
    .withIndex("by_from", (q) => q.eq("fromProfileId", profileId))
    .collect();
  const accepted = rows.filter((row) => row.status === "accepted");
  // one row per friend, even if older data contains a duplicate pair
  const byProfile = new Map<
    string,
    { profile: ReturnType<typeof publicCard>; rank: number | null; since: number }
  >();
  for (const row of accepted) {
    const profile = await ctx.db.get(row.toProfileId);
    if (!profile) continue;
    const key = String(profile._id);
    const candidate = {
      profile: publicCard(profile),
      rank: row.rank ?? null,
      since: row.createdAt,
    };
    const existing = byProfile.get(key);
    if (!existing || (candidate.rank ?? 99) < (existing.rank ?? 99)) {
      byProfile.set(key, candidate);
    }
  }
  return [...byProfile.values()].sort(
    (a, b) => (a.rank ?? 99) - (b.rank ?? 99) || a.since - b.since,
  );
}

/** Friends of a profile (defaults to your own). */
export const list = query({
  args: { handle: v.optional(v.string()) },
  handler: async (ctx, { handle }) => {
    const profile = handle
      ? await findByHandle(ctx, handle)
      : await currentProfile(ctx);
    if (!profile) return { friends: [], top8: [], total: 0 };
    const friends = await acceptedFriends(ctx, profile._id);
    const top8 = friends.filter((row) => row.rank !== null).slice(0, 8);
    return { friends, top8, total: friends.length };
  },
});

export const status = query({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const me = await currentProfile(ctx);
    if (!me) return { kind: "guest" as const, rank: null, mutuals: 0 };
    if (me._id === profileId) return { kind: "self" as const, rank: null, mutuals: 0 };

    const mine = await friendshipFrom(ctx, me._id, profileId);
    const theirs = await friendshipFrom(ctx, profileId, me._id);
    const kind = mine?.status === "accepted"
      ? ("friends" as const)
      : mine?.status === "pending"
        ? ("pending_out" as const)
        : theirs?.status === "pending"
          ? ("pending_in" as const)
          : ("none" as const);

    let mutuals = 0;
    const myFriends = await acceptedFriends(ctx, me._id);
    const theirFriends = await acceptedFriends(ctx, profileId);
    const theirIds = new Set(theirFriends.map((row) => String(row.profile._id)));
    for (const row of myFriends) {
      if (theirIds.has(String(row.profile._id))) mutuals += 1;
    }

    return { kind, rank: mine?.rank ?? null, mutuals };
  },
});

export const requests = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return { incoming: [], outgoing: [], unread: 0 };
    const mine = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
      .collect();

    const incoming: { profile: ReturnType<typeof publicCard>; createdAt: number; rowId: Id<"friendships"> }[] = [];
    const outgoing: { profile: ReturnType<typeof publicCard>; createdAt: number; rowId: Id<"friendships"> }[] = [];

    for (const row of mine) {
      if (row.status !== "pending") continue;
      const profile = await ctx.db.get(row.toProfileId);
      if (profile) {
        outgoing.push({ profile: publicCard(profile), createdAt: row.createdAt, rowId: row._id });
      }
    }

    const all = await ctx.db.query("friendships").collect();
    for (const row of all) {
      if (row.status !== "pending" || row.toProfileId !== me._id) continue;
      const profile = await ctx.db.get(row.fromProfileId);
      if (profile) {
        incoming.push({ profile: publicCard(profile), createdAt: row.createdAt, rowId: row._id });
      }
    }

    return {
      incoming: incoming.sort((a, b) => b.createdAt - a.createdAt),
      outgoing: outgoing.sort((a, b) => b.createdAt - a.createdAt),
      unread: incoming.length,
    };
  },
});

export const send = mutation({
  args: { profileId: v.id("profiles"), note: v.optional(v.string()) },
  handler: async (ctx, { profileId }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `friend-request:${me._id}`, 40, 60 * 60 * 1000);
    if (profileId === me._id) throw new Error("You're already stuck with yourself.");
    const target = await ctx.db.get(profileId);
    if (!target) throw new Error("That profile no longer exists.");
    const privacy = target.privacy ?? DEFAULT_PRIVACY;
    if (!privacy.allowFriendRequests) {
      throw new Error(`${target.displayName} has friend requests turned off.`);
    }
    if (await isBlockedEitherWay(ctx, me._id, profileId)) {
      throw new Error("You can't send a friend request to this member.");
    }
    const mine = await friendshipFrom(ctx, me._id, profileId);
    if (mine) {
      if (mine.status === "accepted") return { kind: "friends" as const };
      return { kind: "pending_out" as const };
    }
    const theirs = await friendshipFrom(ctx, profileId, me._id);
    const now = Date.now();
    if (theirs && theirs.status === "pending") {
      await ctx.db.patch(theirs._id, { status: "accepted" });
      await ctx.db.insert("friendships", {
        fromProfileId: me._id,
        toProfileId: profileId,
        status: "accepted",
        pinned: false,
        createdAt: now,
      });
      await notify(ctx, {
        profileId,
        kind: "friend_accept",
        text: `${me.displayName} accepted your friend request.`,
        href: `/friends`,
        actorProfileId: me._id,
      });
      return { kind: "friends" as const };
    }
    if (theirs && theirs.status === "accepted") {
      await ctx.db.insert("friendships", {
        fromProfileId: me._id,
        toProfileId: profileId,
        status: "accepted",
        pinned: false,
        createdAt: now,
      });
      return { kind: "friends" as const };
    }

    await ctx.db.insert("friendships", {
      fromProfileId: me._id,
      toProfileId: profileId,
      status: "pending",
      pinned: false,
      createdAt: now,
    });
    await notify(ctx, {
      profileId,
      kind: "friend_request",
      text: `${me.displayName} wants to be your friend.`,
      href: "/friends",
      actorProfileId: me._id,
    });
    return { kind: "pending_out" as const };
  },
});

export const respond = mutation({
  args: { profileId: v.id("profiles"), accept: v.boolean() },
  handler: async (ctx, { profileId, accept }) => {
    const me = await requireProfile(ctx);
    const theirs = await friendshipFrom(ctx, profileId, me._id);
    if (!theirs || theirs.status !== "pending") {
      throw new Error("That request is no longer waiting.");
    }
    if (!accept) {
      await ctx.db.delete(theirs._id);
      return { kind: "rejected" as const };
    }
    const now = Date.now();
    await ctx.db.patch(theirs._id, { status: "accepted" });
    const mine = await friendshipFrom(ctx, me._id, profileId);
    if (!mine) {
      await ctx.db.insert("friendships", {
        fromProfileId: me._id,
        toProfileId: profileId,
        status: "accepted",
        pinned: false,
        createdAt: now,
      });
    }
    await notify(ctx, {
      profileId,
      kind: "friend_accept",
      text: `${me.displayName} accepted your friend request.`,
      href: "/friends",
      actorProfileId: me._id,
    });
    return { kind: "friends" as const };
  },
});

export const remove = mutation({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const me = await requireProfile(ctx);
    const mine = await friendshipFrom(ctx, me._id, profileId);
    const theirs = await friendshipFrom(ctx, profileId, me._id);
    if (mine) await ctx.db.delete(mine._id);
    if (theirs) await ctx.db.delete(theirs._id);
    return { kind: "none" as const };
  },
});

/** Saves the Top 8 order. Pass fewer than 8 to leave spots open. */
export const setTop8 = mutation({
  args: { profileIds: v.array(v.id("profiles")) },
  handler: async (ctx, { profileIds }) => {
    const me = await requireProfile(ctx);
    const unique = profileIds.slice(0, 8).filter((id, index) => profileIds.indexOf(id) === index);
    const mine = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
      .collect();
    for (const row of mine) {
      const position = unique.findIndex((id) => id === row.toProfileId);
      const rank = position >= 0 ? position + 1 : undefined;
      if ((row.rank ?? null) !== (rank ?? null)) {
        await ctx.db.patch(row._id, { rank, pinned: rank !== undefined });
      }
    }
    await ctx.db.patch(me._id, { lastActiveAt: Date.now() });
    return { count: unique.length };
  },
});

export const removeFriend = mutation({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const me = await requireProfile(ctx);
    const mine = await friendshipFrom(ctx, me._id, profileId);
    const theirs = await friendshipFrom(ctx, profileId, me._id);
    if (mine) await ctx.db.delete(mine._id);
    if (theirs) await ctx.db.delete(theirs._id);
    return true;
  },
});

/** Friends shared with another member, shown on profiles and friend pages. */
export const mutual = query({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const me = await currentProfile(ctx);
    if (!me) return [];
    const mine = await acceptedFriends(ctx, me._id);
    const theirs = await acceptedFriends(ctx, profileId);
    const theirIds = new Set(theirs.map((row) => String(row.profile._id)));
    return mine
      .filter((row) => theirIds.has(String(row.profile._id)))
      .map((row) => row.profile);
  },
});

/** Activity feed: what your friends have been up to. */
export const activity = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return [];
    const friends = await acceptedFriends(ctx, me._id);
    const friendIds = new Set(friends.map((row) => String(row.profile._id)));
    const nameOf = new Map(friends.map((row) => [String(row.profile._id), row.profile]));

    const feed: {
      kind: string;
      text: string;
      href: string;
      createdAt: number;
      who: string;
      avatarUrl: string;
    }[] = [];

    const comments = await ctx.db.query("comments").collect();
    for (const comment of comments) {
      const authorKey = String(comment.authorProfileId);
      if (!friendIds.has(authorKey)) continue;
      const author = nameOf.get(authorKey);
      const target = await ctx.db.get(comment.profileId);
      if (!author || !target) continue;
      feed.push({
        kind: "comment",
        text: `${author.displayName} left a comment on ${target.displayName}'s profile`,
        href: `/profile/${target.handle}`,
        createdAt: comment.createdAt,
        who: author.displayName,
        avatarUrl: author.avatarUrl,
      });
    }

    const bulletins = await ctx.db.query("bulletins").collect();
    for (const bulletin of bulletins) {
      const authorKey = String(bulletin.authorProfileId);
      if (!friendIds.has(authorKey)) continue;
      const author = nameOf.get(authorKey);
      if (!author) continue;
      feed.push({
        kind: "bulletin",
        text: `${author.displayName} posted "${bulletin.title}"`,
        href: `/bulletins`,
        createdAt: bulletin.createdAt,
        who: author.displayName,
        avatarUrl: author.avatarUrl,
      });
    }

    const posts = await ctx.db.query("blogPosts").collect();
    for (const post of posts) {
      const authorKey = String(post.authorProfileId);
      if (!friendIds.has(authorKey)) continue;
      const author = nameOf.get(authorKey);
      if (!author) continue;
      feed.push({
        kind: "blog",
        text: `${author.displayName} wrote a new blog: "${post.title}"`,
        href: `/blogs`,
        createdAt: post.createdAt,
        who: author.displayName,
        avatarUrl: author.avatarUrl,
      });
    }

    return feed.sort((a, b) => b.createdAt - a.createdAt).slice(0, 25);
  },
});

/** Suggests people who share your interests. */
export const discovery = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return [];
    const all = await ctx.db.query("profiles").collect();
    const myFriends = await acceptedFriends(ctx, me._id);
    const friendIds = new Set(myFriends.map((row) => String(row.profile._id)));
    const words = [
      ...(me.interests ?? "").toLowerCase().split(/[\s,]+/),
      ...(me.favoriteMusic ?? "").toLowerCase().split(/[\s,]+/),
      me.scene,
    ].filter((word) => word.length > 3);

    return all
      .filter(
        (profile) =>
          String(profile._id) !== String(me._id) &&
          !friendIds.has(String(profile._id)),
      )
      .map((profile) => {
        const haystack = `${profile.interests ?? ""} ${profile.favoriteMusic ?? ""} ${profile.bio} ${profile.scene}`.toLowerCase();
        const score = words.filter((word) => haystack.includes(word)).length;
        return { profile: publicCard(profile), score };
      })
      .sort((a, b) => b.score - a.score || b.profile.lastActiveAt - a.profile.lastActiveAt)
      .slice(0, 8)
      .map((entry) => entry.profile);
  },
});

export type FriendRow = {
  profile: ReturnType<typeof publicCard>;
  rank: number | null;
  since: number;
};

export type FriendshipDoc = Doc<"friendships">;
