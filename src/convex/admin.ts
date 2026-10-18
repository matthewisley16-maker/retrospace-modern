import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { isAdminEmail } from "./lib/admins";

/**
 * Everything the Admin panel reads and writes goes through here, and every
 * handler re-checks the caller's email against the server-side admin list.
 * Guests and ordinary members get `isAdmin: false` / an error, never data.
 */

type AdminUser = { _id: string; email?: string; name?: string };

/**
 * Who the caller is, if they are an admin — and never anything else.
 *
 * This runs on every page (the session hook asks for it), so it must not be
 * able to throw. A session token is not guaranteed to name a live user row: a
 * stale, half-signed-in or foreign token can carry a subject that `db.get`
 * rejects outright. Failing the lookup here — the probe, not the data — simply
 * means "not an admin"; the queries that actually read admin data go through
 * `requireAdmin` below and still fail loudly if something is really wrong.
 */
async function adminOrNull(ctx: QueryCtx | MutationCtx): Promise<AdminUser | null> {
  let userId: string | null = null;
  try {
    userId = await getAuthUserId(ctx);
  } catch {
    return null;
  }
  if (typeof userId !== "string" || !userId) return null;

  let user: Doc<"users"> | null = null;
  try {
    user = await ctx.db.get(userId as Id<"users">);
  } catch {
    return null;
  }
  if (!user) return null;
  return isAdminEmail(user.email)
    ? { _id: user._id as string, email: user.email, name: user.name }
    : null;
}

async function requireAdmin(ctx: QueryCtx | MutationCtx): Promise<AdminUser> {
  const admin = await adminOrNull(ctx);
  if (!admin) throw new Error("Only the site admins can do that.");
  return admin;
}

/** Powers the Admin tab: safe for anyone to call, it only ever names the caller. */
export const whoAmI = query({
  args: {},
  handler: async (ctx) => {
    const admin = await adminOrNull(ctx);
    return { isAdmin: Boolean(admin), email: admin?.email ?? null };
  },
});

/** Rows are counted by reading a capped page, so a huge table cannot stall us. */
const COUNT_CAP = 500;

async function countUpTo(
  ctx: QueryCtx,
  table:
    | "profiles"
    | "themes"
    | "comments"
    | "testimonials"
    | "messages"
    | "bulletins"
    | "blogPosts"
    | "groups"
    | "events",
): Promise<{ total: number; capped: boolean }> {
  const rows = await (ctx.db.query(table as never) as unknown as {
    take: (n: number) => Promise<unknown[]>;
  }).take(COUNT_CAP + 1);
  return { total: Math.min(rows.length, COUNT_CAP), capped: rows.length > COUNT_CAP };
}

/** The numbers, the newest members and the reports waiting for an admin. */
export const overview = query({
  args: {},
  handler: async (ctx) => {
    const admin = await requireAdmin(ctx);

    const [
      members,
      layouts,
      comments,
      testimonials,
      messages,
      bulletins,
      blogPosts,
      groups,
      events,
    ] = await Promise.all([
      countUpTo(ctx, "profiles"),
      countUpTo(ctx, "themes"),
      countUpTo(ctx, "comments"),
      countUpTo(ctx, "testimonials"),
      countUpTo(ctx, "messages"),
      countUpTo(ctx, "bulletins"),
      countUpTo(ctx, "blogPosts"),
      countUpTo(ctx, "groups"),
      countUpTo(ctx, "events"),
    ]);

    const reports = await ctx.db
      .query("reports")
      .withIndex("by_created")
      .order("desc")
      .take(40);

    const openReports = [];
    for (const report of reports.filter((row) => !row.resolved).slice(0, 15)) {
      const reporter = await ctx.db.get(report.reporterProfileId);
      openReports.push({
        _id: report._id,
        targetKind: report.targetKind,
        targetId: report.targetId,
        reason: report.reason,
        createdAt: report.createdAt,
        reporter: reporter
          ? { handle: reporter.handle, displayName: reporter.displayName }
          : null,
      });
    }

    const newestProfiles = await ctx.db
      .query("profiles")
      .withIndex("by_created")
      .order("desc")
      .take(10);

    const newestMembers = [];
    for (const profile of newestProfiles) {
      // demo profiles belong to no account at all, so there is no email to show
      const user = profile.userId ? await ctx.db.get(profile.userId) : null;
      newestMembers.push({
        _id: profile._id,
        handle: profile.handle,
        displayName: profile.displayName,
        email: user?.email ?? null,
        createdAt: profile.createdAt,
        lastActiveAt: profile.lastActiveAt,
        profileViews: profile.profileViews ?? 0,
        isDemo: profile.isDemo ?? false,
      });
    }

    const newestThemes = await ctx.db
      .query("themes")
      .withIndex("by_gallery")
      .order("desc")
      .take(8);

    return {
      admin,
      counts: {
        members,
        layouts,
        comments,
        testimonials,
        messages,
        bulletins,
        blogPosts,
        groups,
        events,
        openReports: reports.filter((row) => !row.resolved).length,
        resolvedReports: reports.filter((row) => row.resolved).length,
      },
      newestMembers,
      newestThemes: newestThemes.map((theme) => ({
        _id: theme._id,
        name: theme.name,
        category: theme.category,
        published: theme.published,
        createdAt: theme.createdAt,
        installs: theme.installCount ?? 0,
      })),
      openReports,
    };
  },
});

/** Closing a report from the panel. The community queue keeps its own copy. */
export const setReportResolved = mutation({
  args: { reportId: v.id("reports"), resolved: v.boolean() },
  handler: async (ctx, { reportId, resolved }) => {
    await requireAdmin(ctx);
    await ctx.db.patch(reportId, { resolved });
    return resolved;
  },
});
