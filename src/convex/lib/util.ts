import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

/** Any context that can read the database (queries and mutations). */
export type ReadCtx = { db: QueryCtx["db"] };

export async function currentUserId(ctx: ReadCtx): Promise<Id<"users"> | null> {
  return await getAuthUserId(ctx as unknown as QueryCtx);
}

export async function currentProfile(ctx: ReadCtx): Promise<Doc<"profiles"> | null> {
  const userId = await currentUserId(ctx);
  if (!userId) return null;
  return await ctx.db
    .query("profiles")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .first();
}

export async function requireProfile(ctx: ReadCtx): Promise<Doc<"profiles">> {
  const profile = await currentProfile(ctx);
  if (!profile) {
    throw new Error(
      "You need a RetroSpace profile first — create one from the sign up page.",
    );
  }
  return profile;
}

export function clean(text: unknown, max: number): string {
  if (typeof text !== "string") return "";
  return text
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim()
    .slice(0, max);
}

export function cleanLine(text: unknown, max: number): string {
  return clean(text, max).replace(/\s*\n+\s*/g, " ").trim();
}

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export const RESERVED_USERNAMES = new Set([
  "home",
  "login",
  "signup",
  "logout",
  "browse",
  "search",
  "friends",
  "messages",
  "mail",
  "bulletins",
  "blogs",
  "blog",
  "groups",
  "events",
  "music",
  "videos",
  "themes",
  "theme",
  "editor",
  "learn",
  "settings",
  "account",
  "profiles",
  "profile",
  "admin",
  "api",
  "about",
  "help",
  "terms",
  "privacy",
  "creators",
  "comments",
  "testimonials",
  "invite",
  "new",
  "edit",
  "me",
  "u",
  "p",
  "report",
  "moderation",
]);

export function normalizeUsername(raw: unknown): string {
  if (typeof raw !== "string") throw new Error("Pick a username first.");
  const value = raw.trim().toLowerCase().replace(/^@/, "");
  if (!USERNAME_RE.test(value)) {
    throw new Error(
      "Usernames are 3-20 characters of lowercase letters, numbers and underscores.",
    );
  }
  if (RESERVED_USERNAMES.has(value)) {
    throw new Error("That username is reserved. Try another one.");
  }
  return value;
}

export async function uniqueUsername(ctx: ReadCtx, raw: string): Promise<string> {
  const base = normalizeUsername(raw);
  let candidate = base;
  let n = 0;
  for (;;) {
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_handle", (q) => q.eq("handle", candidate))
      .first();
    if (!existing) return candidate;
    n += 1;
    candidate = `${base}${n}`.slice(0, 20);
  }
}

export async function findByHandle(
  ctx: ReadCtx,
  handle: string,
): Promise<Doc<"profiles"> | null> {
  return await ctx.db
    .query("profiles")
    .withIndex("by_handle", (q) => q.eq("handle", handle.trim().toLowerCase()))
    .first();
}

/** Simple fixed-window rate limiter backed by the rateLimits table. */
export async function rateLimit(
  ctx: MutationCtx,
  key: string,
  limit: number,
  windowMs: number,
): Promise<void> {
  const now = Date.now();
  const row = await ctx.db
    .query("rateLimits")
    .withIndex("by_key", (q) => q.eq("key", key))
    .first();
  if (!row || now - row.windowStart > windowMs) {
    if (row) {
      await ctx.db.patch(row._id, { count: 1, windowStart: now });
    } else {
      await ctx.db.insert("rateLimits", { key, count: 1, windowStart: now });
    }
    return;
  }
  if (row.count >= limit) {
    const minutes = Math.max(
      1,
      Math.round((windowMs - (now - row.windowStart)) / 60000),
    );
    throw new Error(
      `Slow down a little — you've hit the limit. Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    );
  }
  await ctx.db.patch(row._id, { count: row.count + 1 });
}

export type NotificationKind =
  | "comment"
  | "testimonial"
  | "friend_request"
  | "friend_accept"
  | "message"
  | "bulletin"
  | "theme";

export async function notify(
  ctx: MutationCtx,
  args: {
    profileId: Id<"profiles">;
    kind: NotificationKind;
    text: string;
    href: string;
    actorProfileId?: Id<"profiles">;
  },
): Promise<void> {
  if (args.actorProfileId && args.actorProfileId === args.profileId) return;
  await ctx.db.insert("notifications", {
    profileId: args.profileId,
    kind: args.kind,
    text: cleanLine(args.text, 160),
    href: args.href.slice(0, 200),
    actorProfileId: args.actorProfileId,
    createdAt: Date.now(),
  });
}

export async function isBlockedEitherWay(
  ctx: ReadCtx,
  aId: Id<"profiles">,
  bId: Id<"profiles">,
): Promise<boolean> {
  const out = await ctx.db
    .query("blocks")
    .withIndex("by_blocker", (q) => q.eq("blockerProfileId", aId))
    .collect();
  if (out.some((row) => row.blockedProfileId === bId)) return true;
  const back = await ctx.db
    .query("blocks")
    .withIndex("by_blocker", (q) => q.eq("blockerProfileId", bId))
    .collect();
  return back.some((row) => row.blockedProfileId === aId);
}
