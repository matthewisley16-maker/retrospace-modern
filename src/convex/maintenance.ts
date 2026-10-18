import { internalMutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";

type Row = { _id: unknown };

async function deleteRows(rows: Row[], ctx: MutationCtx) {
  for (const row of rows) await ctx.db.delete(row._id as never);
}

/**
 * Deletes the demo/sample community that earlier builds seeded into this
 * deployment, together with everything it authored. Rows belonging to real
 * members are never touched: only profiles flagged `isDemo` and rows that
 * point at them (or at themes they owned) are removed.
 */
export const purgeDemoData = internalMutation({
  args: {},
  handler: async (ctx) => {
    const profiles = await ctx.db.query("profiles").collect();
    const demoProfiles = profiles.filter((profile) => profile.isDemo);
    const demoIds = new Set(demoProfiles.map((profile) => String(profile._id)));
    const isDemoProfile = (id: unknown) => demoIds.has(String(id));

    const themes = await ctx.db.query("themes").collect();
    const demoThemes = themes.filter(
      (theme) => theme.isDemo || isDemoProfile(theme.ownerProfileId),
    );
    const demoThemeIds = new Set(demoThemes.map((theme) => String(theme._id)));
    const isDemoTheme = (id: unknown) => demoThemeIds.has(String(id));

    const blogPosts = await ctx.db.query("blogPosts").collect();
    const demoPosts = new Set(
      blogPosts
        .filter((post) => isDemoProfile(post.authorProfileId))
        .map((post) => String(post._id)),
    );

    const groups = await ctx.db.query("groups").collect();
    const demoGroups = new Set(
      groups
        .filter((group) => isDemoProfile(group.ownerProfileId))
        .map((group) => String(group._id)),
    );

    const events = await ctx.db.query("events").collect();
    const demoEvents = new Set(
      events
        .filter((event) => isDemoProfile(event.hostProfileId))
        .map((event) => String(event._id)),
    );

    const removed = {
      profiles: demoProfiles.length,
      themes: demoThemes.length,
      themeVersions: 0,
      themeLikes: 0,
      themeFavorites: 0,
      themeInstalls: 0,
      comments: 0,
      testimonials: 0,
      messages: 0,
      notifications: 0,
      friendships: 0,
      bulletins: 0,
      blogPosts: 0,
      blogComments: 0,
      groups: 0,
      groupMembers: 0,
      groupPosts: 0,
      events: 0,
      eventAttendees: 0,
      blocks: 0,
      reports: 0,
      aiMessages: 0,
      wallPosts: 0,
    };

    const versions = await ctx.db.query("themeVersions").collect();
    const deadVersions = versions.filter((row) => isDemoTheme(row.themeId));
    removed.themeVersions = deadVersions.length;
    await deleteRows(deadVersions, ctx);

    const likes = await ctx.db.query("themeLikes").collect();
    const deadLikes = likes.filter(
      (row) => isDemoTheme(row.themeId) || isDemoProfile(row.profileId),
    );
    removed.themeLikes = deadLikes.length;
    await deleteRows(deadLikes, ctx);

    const favorites = await ctx.db.query("themeFavorites").collect();
    const deadFavorites = favorites.filter(
      (row) => isDemoTheme(row.themeId) || isDemoProfile(row.profileId),
    );
    removed.themeFavorites = deadFavorites.length;
    await deleteRows(deadFavorites, ctx);

    const installs = await ctx.db.query("themeInstalls").collect();
    const deadInstalls = installs.filter(
      (row) =>
        isDemoTheme(row.themeId) ||
        isDemoTheme(row.copiedThemeId) ||
        isDemoProfile(row.profileId),
    );
    removed.themeInstalls = deadInstalls.length;
    await deleteRows(deadInstalls, ctx);

    await deleteRows(demoThemes, ctx);

    const comments = await ctx.db.query("comments").collect();
    const deadComments = comments.filter(
      (row) => isDemoProfile(row.profileId) || isDemoProfile(row.authorProfileId),
    );
    removed.comments = deadComments.length;
    await deleteRows(deadComments, ctx);

    const testimonials = await ctx.db.query("testimonials").collect();
    const deadTestimonials = testimonials.filter(
      (row) => isDemoProfile(row.profileId) || isDemoProfile(row.authorProfileId),
    );
    removed.testimonials = deadTestimonials.length;
    await deleteRows(deadTestimonials, ctx);

    const messages = await ctx.db.query("messages").collect();
    const deadMessages = messages.filter(
      (row) =>
        isDemoProfile(row.fromProfileId) || isDemoProfile(row.toProfileId),
    );
    removed.messages = deadMessages.length;
    await deleteRows(deadMessages, ctx);

    const notifications = await ctx.db.query("notifications").collect();
    const deadNotifications = notifications.filter(
      (row) =>
        isDemoProfile(row.profileId) ||
        (row.actorProfileId !== undefined && isDemoProfile(row.actorProfileId)),
    );
    removed.notifications = deadNotifications.length;
    await deleteRows(deadNotifications, ctx);

    const friendships = await ctx.db.query("friendships").collect();
    const deadFriendships = friendships.filter(
      (row) =>
        isDemoProfile(row.fromProfileId) || isDemoProfile(row.toProfileId),
    );
    removed.friendships = deadFriendships.length;
    await deleteRows(deadFriendships, ctx);

    const bulletins = await ctx.db.query("bulletins").collect();
    const deadBulletins = bulletins.filter((row) =>
      isDemoProfile(row.authorProfileId),
    );
    removed.bulletins = deadBulletins.length;
    await deleteRows(deadBulletins, ctx);

    const blogComments = await ctx.db.query("blogComments").collect();
    const deadBlogComments = blogComments.filter(
      (row) =>
        isDemoProfile(row.authorProfileId) || demoPosts.has(String(row.postId)),
    );
    removed.blogComments = deadBlogComments.length;
    await deleteRows(deadBlogComments, ctx);

    const deadPosts = blogPosts.filter((post) => demoPosts.has(String(post._id)));
    removed.blogPosts = deadPosts.length;
    await deleteRows(deadPosts, ctx);

    const groupPosts = await ctx.db.query("groupPosts").collect();
    const deadGroupPosts = groupPosts.filter(
      (row) =>
        isDemoProfile(row.authorProfileId) || demoGroups.has(String(row.groupId)),
    );
    removed.groupPosts = deadGroupPosts.length;
    await deleteRows(deadGroupPosts, ctx);

    const groupMembers = await ctx.db.query("groupMembers").collect();
    const deadGroupMembers = groupMembers.filter(
      (row) =>
        isDemoProfile(row.profileId) || demoGroups.has(String(row.groupId)),
    );
    removed.groupMembers = deadGroupMembers.length;
    await deleteRows(deadGroupMembers, ctx);

    const deadGroups = groups.filter((group) => demoGroups.has(String(group._id)));
    removed.groups = deadGroups.length;
    await deleteRows(deadGroups, ctx);

    const eventAttendees = await ctx.db.query("eventAttendees").collect();
    const deadAttendees = eventAttendees.filter(
      (row) =>
        isDemoProfile(row.profileId) || demoEvents.has(String(row.eventId)),
    );
    removed.eventAttendees = deadAttendees.length;
    await deleteRows(deadAttendees, ctx);

    const deadEvents = events.filter((event) => demoEvents.has(String(event._id)));
    removed.events = deadEvents.length;
    await deleteRows(deadEvents, ctx);

    const blocks = await ctx.db.query("blocks").collect();
    const deadBlocks = blocks.filter(
      (row) =>
        isDemoProfile(row.blockerProfileId) ||
        isDemoProfile(row.blockedProfileId),
    );
    removed.blocks = deadBlocks.length;
    await deleteRows(deadBlocks, ctx);

    const reports = await ctx.db.query("reports").collect();
    const deadReports = reports.filter((row) =>
      isDemoProfile(row.reporterProfileId),
    );
    removed.reports = deadReports.length;
    await deleteRows(deadReports, ctx);

    const aiMessages = await ctx.db.query("aiMessages").collect();
    const deadAi = aiMessages.filter((row) => isDemoProfile(row.profileId));
    removed.aiMessages = deadAi.length;
    await deleteRows(deadAi, ctx);

    const wallPosts = await ctx.db.query("wallPosts").collect();
    const deadWall = wallPosts.filter(
      (row) => isDemoProfile(row.profileId) || isDemoProfile(row.authorProfileId),
    );
    removed.wallPosts = deadWall.length;
    await deleteRows(deadWall, ctx);

    await deleteRows(demoProfiles, ctx);

    return removed;
  },
});

/**
 * Removes rows whose owner no longer exists (for example content authored by
 * the deleted demo community, or by accounts deleted in an earlier build).
 * Genuine members and their content are untouched.
 */
export const purgeOrphanedContent = internalMutation({
  args: {},
  handler: async (ctx) => {
    const profiles = await ctx.db.query("profiles").collect();
    const ids = new Set(profiles.map((profile) => String(profile._id)));
    const missing = (id: unknown) => !ids.has(String(id));
    const counts: Record<string, number> = {};
    const bump = (key: string, n: number) => {
      counts[key] = (counts[key] ?? 0) + n;
    };

    const groups = await ctx.db.query("groups").collect();
    const deadGroups = groups.filter((group) => missing(group.ownerProfileId));
    const deadGroupIds = new Set(deadGroups.map((group) => String(group._id)));

    const groupPosts = await ctx.db.query("groupPosts").collect();
    const deadGroupPosts = groupPosts.filter(
      (row) => missing(row.authorProfileId) || deadGroupIds.has(String(row.groupId)),
    );
    bump("groupPosts", deadGroupPosts.length);
    await deleteRows(deadGroupPosts, ctx);

    const groupMembers = await ctx.db.query("groupMembers").collect();
    const deadGroupMembers = groupMembers.filter(
      (row) => missing(row.profileId) || deadGroupIds.has(String(row.groupId)),
    );
    bump("groupMembers", deadGroupMembers.length);
    await deleteRows(deadGroupMembers, ctx);

    bump("groups", deadGroups.length);
    await deleteRows(deadGroups, ctx);

    const events = await ctx.db.query("events").collect();
    const deadEvents = events.filter((event) => missing(event.hostProfileId));
    const deadEventIds = new Set(deadEvents.map((event) => String(event._id)));

    const attendees = await ctx.db.query("eventAttendees").collect();
    const deadAttendees = attendees.filter(
      (row) => missing(row.profileId) || deadEventIds.has(String(row.eventId)),
    );
    bump("eventAttendees", deadAttendees.length);
    await deleteRows(deadAttendees, ctx);

    bump("events", deadEvents.length);
    await deleteRows(deadEvents, ctx);

    const posts = await ctx.db.query("blogPosts").collect();
    const deadPosts = posts.filter((post) => missing(post.authorProfileId));
    const deadPostIds = new Set(deadPosts.map((post) => String(post._id)));

    const blogComments = await ctx.db.query("blogComments").collect();
    const deadBlogComments = blogComments.filter(
      (row) => missing(row.authorProfileId) || deadPostIds.has(String(row.postId)),
    );
    bump("blogComments", deadBlogComments.length);
    await deleteRows(deadBlogComments, ctx);

    bump("blogPosts", deadPosts.length);
    await deleteRows(deadPosts, ctx);

    const bulletins = await ctx.db.query("bulletins").collect();
    const deadBulletins = bulletins.filter((row) => missing(row.authorProfileId));
    bump("bulletins", deadBulletins.length);
    await deleteRows(deadBulletins, ctx);

    const comments = await ctx.db.query("comments").collect();
    const deadComments = comments.filter(
      (row) => missing(row.profileId) || missing(row.authorProfileId),
    );
    bump("comments", deadComments.length);
    await deleteRows(deadComments, ctx);

    const testimonials = await ctx.db.query("testimonials").collect();
    const deadTestimonials = testimonials.filter(
      (row) => missing(row.profileId) || missing(row.authorProfileId),
    );
    bump("testimonials", deadTestimonials.length);
    await deleteRows(deadTestimonials, ctx);

    const messages = await ctx.db.query("messages").collect();
    const deadMessages = messages.filter(
      (row) => missing(row.fromProfileId) || missing(row.toProfileId),
    );
    bump("messages", deadMessages.length);
    await deleteRows(deadMessages, ctx);

    const notifications = await ctx.db.query("notifications").collect();
    const deadNotifications = notifications.filter(
      (row) =>
        missing(row.profileId) ||
        (row.actorProfileId !== undefined && missing(row.actorProfileId)),
    );
    bump("notifications", deadNotifications.length);
    await deleteRows(deadNotifications, ctx);

    const friendships = await ctx.db.query("friendships").collect();
    const deadFriendships = friendships.filter(
      (row) => missing(row.fromProfileId) || missing(row.toProfileId),
    );
    bump("friendships", deadFriendships.length);
    await deleteRows(deadFriendships, ctx);

    const blocks = await ctx.db.query("blocks").collect();
    const deadBlocks = blocks.filter(
      (row) => missing(row.blockerProfileId) || missing(row.blockedProfileId),
    );
    bump("blocks", deadBlocks.length);
    await deleteRows(deadBlocks, ctx);

    const reports = await ctx.db.query("reports").collect();
    const deadReports = reports.filter((row) => missing(row.reporterProfileId));
    bump("reports", deadReports.length);
    await deleteRows(deadReports, ctx);

    const aiMessages = await ctx.db.query("aiMessages").collect();
    const deadAi = aiMessages.filter((row) => missing(row.profileId));
    bump("aiMessages", deadAi.length);
    await deleteRows(deadAi, ctx);

    const wallPosts = await ctx.db.query("wallPosts").collect();
    const deadWall = wallPosts.filter(
      (row) => missing(row.profileId) || missing(row.authorProfileId),
    );
    bump("wallPosts", deadWall.length);
    await deleteRows(deadWall, ctx);

    const themes = await ctx.db.query("themes").collect();
    const deadThemes = themes.filter((theme) => missing(theme.ownerProfileId));
    const deadThemeIds = new Set(deadThemes.map((theme) => String(theme._id)));

    const versions = await ctx.db.query("themeVersions").collect();
    const deadVersions = versions.filter((row) =>
      deadThemeIds.has(String(row.themeId)),
    );
    bump("themeVersions", deadVersions.length);
    await deleteRows(deadVersions, ctx);

    const likes = await ctx.db.query("themeLikes").collect();
    const deadLikes = likes.filter(
      (row) => deadThemeIds.has(String(row.themeId)) || missing(row.profileId),
    );
    bump("themeLikes", deadLikes.length);
    await deleteRows(deadLikes, ctx);

    const favorites = await ctx.db.query("themeFavorites").collect();
    const deadFavorites = favorites.filter(
      (row) => deadThemeIds.has(String(row.themeId)) || missing(row.profileId),
    );
    bump("themeFavorites", deadFavorites.length);
    await deleteRows(deadFavorites, ctx);

    const installs = await ctx.db.query("themeInstalls").collect();
    const deadInstalls = installs.filter(
      (row) =>
        deadThemeIds.has(String(row.themeId)) ||
        deadThemeIds.has(String(row.copiedThemeId)) ||
        missing(row.profileId),
    );
    bump("themeInstalls", deadInstalls.length);
    await deleteRows(deadInstalls, ctx);

    bump("themes", deadThemes.length);
    await deleteRows(deadThemes, ctx);

    return counts;
  },
});

/**
 * Rebuilds every theme's like / favourite / install counters from the actual
 * rows, removing duplicate likes and duplicate installs along the way. Safe to
 * run repeatedly.
 */
export const recountThemeStats = internalMutation({
  args: {},
  handler: async (ctx) => {
    const themes = await ctx.db.query("themes").collect();
    const report: { themeId: string; likes: number; favorites: number; installs: number }[] = [];

    for (const theme of themes) {
      const likes = await ctx.db
        .query("themeLikes")
        .withIndex("by_theme", (q) => q.eq("themeId", theme._id))
        .collect();
      const seenLikes = new Set<string>();
      for (const row of likes) {
        const key = String(row.profileId);
        if (seenLikes.has(key)) {
          await ctx.db.delete(row._id);
        } else {
          seenLikes.add(key);
        }
      }

      const favorites = await ctx.db
        .query("themeFavorites")
        .withIndex("by_theme", (q) => q.eq("themeId", theme._id))
        .collect();
      const seenFavorites = new Set<string>();
      for (const row of favorites) {
        const key = String(row.profileId);
        if (seenFavorites.has(key)) {
          await ctx.db.delete(row._id);
        } else {
          seenFavorites.add(key);
        }
      }

      const installs = await ctx.db
        .query("themeInstalls")
        .withIndex("by_theme", (q) => q.eq("themeId", theme._id))
        .collect();
      const seenInstalls = new Set<string>();
      for (const row of installs) {
        const key = String(row.profileId);
        if (seenInstalls.has(key)) {
          await ctx.db.delete(row._id);
        } else {
          seenInstalls.add(key);
        }
      }

      const likesCount = seenLikes.size;
      const favoritesCount = seenFavorites.size;
      const installsCount = seenInstalls.size;
      if (
        theme.likeCount !== likesCount ||
        theme.favoriteCount !== favoritesCount ||
        theme.installCount !== installsCount
      ) {
        await ctx.db.patch(theme._id, {
          likeCount: likesCount,
          favoriteCount: favoritesCount,
          installCount: installsCount,
        });
      }
      report.push({
        themeId: String(theme._id),
        likes: likesCount,
        favorites: favoritesCount,
        installs: installsCount,
      });
    }

    return { themes: themes.length, report };
  },
});

/**
 * Removes guest accounts left behind by the old "continue as guest" flow:
 * anonymous auth users, any profile row they created, their auth sessions and
 * the rate-limit rows keyed to them. Email accounts and content from real
 * members are never touched. CLI-only — nothing in the app calls this.
 */
export const purgeAnonymousAccounts = internalMutation({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    const anonIds = new Set(
      users
        .filter((user) => user.isAnonymous === true)
        .map((user) => String(user._id)),
    );
    if (anonIds.size === 0) {
      return { users: 0, profiles: 0, sessions: 0, notifications: 0, rateLimits: 0 };
    }

    const profiles = await ctx.db.query("profiles").collect();
    const guestProfiles = profiles.filter((profile) =>
      anonIds.has(String(profile.userId)),
    );
    const profileIds = new Set(guestProfiles.map((profile) => String(profile._id)));

    const notifications = (await ctx.db.query("notifications").collect()).filter(
      (row) =>
        profileIds.has(String(row.profileId)) ||
        (row.actorProfileId !== undefined &&
          profileIds.has(String(row.actorProfileId))),
    );
    await deleteRows(notifications, ctx);

    const rateLimits = (await ctx.db.query("rateLimits").collect()).filter(
      (row) =>
        [...profileIds].some((id) => String(row.key).includes(id)) ||
        [...anonIds].some((id) => String(row.key).includes(id)),
    );
    await deleteRows(rateLimits, ctx);

    const sessions = (await ctx.db.query("authSessions").collect()).filter(
      (row) => anonIds.has(String(row.userId)),
    );
    const sessionIds = new Set(sessions.map((row) => String(row._id)));
    await deleteRows(sessions, ctx);

    const refreshTokens = (
      await ctx.db.query("authRefreshTokens").collect()
    ).filter((row) => sessionIds.has(String(row.sessionId)));
    await deleteRows(refreshTokens, ctx);

    await deleteRows(guestProfiles, ctx);

    const anonUsers = users.filter((user) => anonIds.has(String(user._id)));
    await deleteRows(anonUsers, ctx);

    return {
      users: anonUsers.length,
      profiles: guestProfiles.length,
      sessions: sessions.length + refreshTokens.length,
      notifications: notifications.length,
      rateLimits: rateLimits.length,
    };
  },
});
