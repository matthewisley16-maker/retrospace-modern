import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import {
  clean,
  cleanLine,
  currentProfile,
  findByHandle,
  isBlockedEitherWay,
  normalizeUsername,
  rateLimit,
  requireProfile,
  uniqueUsername,
  type ReadCtx,
} from "./lib/util";
import {
  buildThemeCss,
  defaultSettings,
  normalizeSettings,
  safeImageUrl,
  sanitizeScopedCss,
  type ThemeSettings,
} from "./lib/themeCore";
import {
  cleanArtworkUrl,
  cleanHttpsUrl,
  findTrack,
  resolvePlaylist,
  resolveProfileSong,
  resolveTrack,
  selectionReferences,
  trackKey,
} from "./lib/music";

export const DEFAULT_PRIVACY = {
  profilePublic: true,
  showOnlineStatus: true,
  allowComments: true,
  commentsFriendsOnly: false,
  allowFriendRequests: true,
  showTop8: true,
  showTestimonials: true,
  showFavoriteThings: true,
};

export function publicCard(profile: Doc<"profiles">) {
  return {
    _id: profile._id,
    handle: profile.handle,
    displayName: profile.displayName,
    accent: profile.accent,
    scene: profile.scene,
    headline: profile.headline,
    moodEmoticon: profile.moodEmoticon ?? "",
    avatarUrl: profile.avatarUrl ?? "",
    location: profile.location ?? "",
    age: profile.age ?? null,
    isDemo: profile.isDemo,
    lastActiveAt: profile.lastActiveAt,
    profileViews: profile.profileViews ?? 0,
  };
}

export type PublicCard = ReturnType<typeof publicCard>;

/** The signed-in member's own profile, or null. */
export const current = query({
  args: {},
  handler: async (ctx) => {
    const profile = await currentProfile(ctx);
    if (!profile) return null;
    return {
      ...profile,
      // uploads are re-signed on every read so the player never holds a
      // temporary URL that has since expired
      playlist: await resolvePlaylist(ctx, profile.playlist ?? []),
      profileSong: await resolveProfileSong(ctx, profile),
      profileSongHidden: profile.profileSongHidden ?? false,
      privacy: profile.privacy ?? DEFAULT_PRIVACY,
      profileViews: profile.profileViews ?? 0,
      settings: normalizeSettings(profile.themeSettings ?? defaultSettings()),
    };
  },
});

/**
 * Creates the profile for the signed-in account on first visit.
 *
 * "No identity on this request" is reported as `{ ok: false, reason:
 * "signed-out" }` rather than thrown: right after sign-in the client can fire
 * this before the fresh token has reached the server, and that is a normal
 * moment in sign-up, not a server error. The client retries it.
 */
export const ensure = mutation({
  args: {
    username: v.optional(v.string()),
    displayName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await currentProfile(ctx);
    if (existing) return { ok: true as const, profileId: existing._id };

    const authId = await getAuthUserId(ctx);
    if (!authId) return { ok: false as const, reason: "signed-out" as const };

    const user = await ctx.db.get(authId);
    if (!user) return { ok: false as const, reason: "signed-out" as const };
    if (user.isAnonymous) {
      return {
        ok: false as const,
        reason: "guest" as const,
        message:
          "Browsing never needs an account. Finish the sign-up form with your email address when you are ready to post.",
      };
    }

    const fallbackName =
      user?.name ?? user?.email?.split("@")[0] ?? "new member";
    const displayName =
      cleanLine(args.displayName ?? fallbackName, 40) || "New Member";
    const handle = args.username
      ? await uniqueUsername(ctx, normalizeUsername(args.username))
      : await uniqueUsername(
          ctx,
          fallbackName.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase().slice(0, 20) ||
            `member${Math.floor(Math.random() * 9000) + 1000}`,
        );

    const now = Date.now();
    const settings = defaultSettings();
    const id = await ctx.db.insert("profiles", {
      userId: authId,
      handle,
      displayName,
      headline: "~*~ just moved in ~*~",
      bio: "Tell everyone who you are. Nobody is grading this.",
      scene: "emo",
      accent: "rose",
      songTitle: "Helena",
      songArtist: "My Chemical Romance",
      isDemo: false,
      createdAt: now,
      lastActiveAt: now,
      moodEmoticon: ":)",
      location: "",
      profileViews: 0,
      privacy: DEFAULT_PRIVACY,
      themeSettings: settings,
      themeCss: buildThemeCss(settings),
    });
    return { ok: true as const, profileId: id };
  },
});

/** Public profile lookup by username, with privacy + block checks. */
export const byHandle = query({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    const profile = await findByHandle(ctx, handle);
    if (!profile) return { profile: null, viewer: null, blocked: false, canView: false };
    const viewer = await currentProfile(ctx);
    const privacy = profile.privacy ?? DEFAULT_PRIVACY;
    let blocked = false;
    if (viewer && viewer._id !== profile._id) {
      blocked = await isBlockedEitherWay(ctx, viewer._id, profile._id);
    }
    const isOwner = Boolean(viewer && viewer._id === profile._id);
    const canView = isOwner || (privacy.profilePublic && !blocked);
    if (!canView) {
      // never leak a private profile's contents
      return {
        profile: null,
        viewer: viewer ? { _id: viewer._id, handle: viewer.handle } : null,
        blocked,
        canView: false,
        isOwner: false,
      };
    }
    return {
      profile: {
        ...profile,
        playlist: await resolvePlaylist(ctx, profile.playlist ?? []),
        // visitors get the same live audio link the owner does, so playback
        // works in another browser or on a phone
        profileSong: await resolveProfileSong(ctx, profile),
        profileSongHidden: profile.profileSongHidden ?? false,
      },
      viewer: viewer ? { _id: viewer._id, handle: viewer.handle } : null,
      blocked: false,
      canView: true,
      isOwner,
    };
  },
});

export const update = mutation({
  args: {
    displayName: v.optional(v.string()),
    headline: v.optional(v.string()),
    moodEmoticon: v.optional(v.string()),
    bio: v.optional(v.string()),
    whoIdLikeToMeet: v.optional(v.string()),
    interests: v.optional(v.string()),
    favoriteMusic: v.optional(v.string()),
    favoriteMovies: v.optional(v.string()),
    favoriteTv: v.optional(v.string()),
    favoriteBooks: v.optional(v.string()),
    heroes: v.optional(v.string()),
    gender: v.optional(v.string()),
    age: v.optional(v.number()),
    location: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    bannerUrl: v.optional(v.string()),
    songTitle: v.optional(v.string()),
    songArtist: v.optional(v.string()),
    songUrl: v.optional(v.string()),
    scene: v.optional(v.string()),
    accent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `profile-update:${me._id}`, 120, 60 * 60 * 1000);

    const patch: Record<string, unknown> = { lastActiveAt: Date.now() };
    if (args.displayName !== undefined) {
      const name = cleanLine(args.displayName, 40);
      if (name.length < 2) throw new Error("Your display name needs 2+ characters.");
      patch.displayName = name;
    }
    if (args.headline !== undefined) patch.headline = cleanLine(args.headline, 120);
    if (args.moodEmoticon !== undefined)
      patch.moodEmoticon = cleanLine(args.moodEmoticon, 4);
    if (args.bio !== undefined) patch.bio = clean(args.bio, 2000);
    if (args.whoIdLikeToMeet !== undefined)
      patch.whoIdLikeToMeet = clean(args.whoIdLikeToMeet, 1000);
    if (args.interests !== undefined) patch.interests = clean(args.interests, 1000);
    if (args.favoriteMusic !== undefined)
      patch.favoriteMusic = clean(args.favoriteMusic, 1000);
    if (args.favoriteMovies !== undefined)
      patch.favoriteMovies = clean(args.favoriteMovies, 1000);
    if (args.favoriteTv !== undefined) patch.favoriteTv = clean(args.favoriteTv, 1000);
    if (args.favoriteBooks !== undefined)
      patch.favoriteBooks = clean(args.favoriteBooks, 1000);
    if (args.heroes !== undefined) patch.heroes = clean(args.heroes, 1000);
    if (args.gender !== undefined) patch.gender = cleanLine(args.gender, 20);
    if (args.age !== undefined) {
      const age = Math.round(Number(args.age));
      patch.age = age > 0 && age < 130 ? age : undefined;
    }
    if (args.location !== undefined) patch.location = cleanLine(args.location, 60);
    if (args.avatarUrl !== undefined) {
      const url = safeImageUrl(args.avatarUrl);
      if (args.avatarUrl && !url)
        throw new Error("Profile pictures need to be an https image link.");
      patch.avatarUrl = url;
    }
    if (args.bannerUrl !== undefined) {
      const url = safeImageUrl(args.bannerUrl);
      if (args.bannerUrl && !url)
        throw new Error("Banners need to be an https image link.");
      patch.bannerUrl = url;
    }
    if (args.songTitle !== undefined) patch.songTitle = cleanLine(args.songTitle, 80);
    if (args.songArtist !== undefined)
      patch.songArtist = cleanLine(args.songArtist, 80);
    if (args.scene !== undefined) {
      if (!["emo", "scene", "goth", "punk", "popPunk", "metal", "indie", "cyber"].includes(args.scene)) {
        throw new Error("Pick a scene from the list.");
      }
      patch.scene = args.scene;
    }
    if (args.accent !== undefined) {
      if (!["rose", "violet", "acid", "ice", "ember", "cyan"].includes(args.accent)) {
        throw new Error("Pick an accent from the list.");
      }
      patch.accent = args.accent;
    }
    if (
      args.songTitle !== undefined ||
      args.songArtist !== undefined ||
      args.songUrl !== undefined
    ) {
      let url = me.profileSong?.url ?? "";
      if (args.songUrl !== undefined) {
        const candidate = args.songUrl.trim().slice(0, 500);
        if (candidate && !/^https:\/\/[^\s"'<>]+$/i.test(candidate)) {
          throw new Error("Song links need to be an https audio link.");
        }
        url = candidate;
      }
      patch.profileSong = {
        title: cleanLine(args.songTitle ?? me.songTitle, 80),
        artist: cleanLine(args.songArtist ?? me.songArtist, 80),
        url: url || undefined,
      };
    }

    await ctx.db.patch(me._id, patch as never);
    return me._id;
  },
});

export const updatePrivacy = mutation({
  args: {
    profilePublic: v.optional(v.boolean()),
    showOnlineStatus: v.optional(v.boolean()),
    allowComments: v.optional(v.boolean()),
    commentsFriendsOnly: v.optional(v.boolean()),
    allowFriendRequests: v.optional(v.boolean()),
    showTop8: v.optional(v.boolean()),
    showTestimonials: v.optional(v.boolean()),
    showFavoriteThings: v.optional(v.boolean()),
    unavailableFor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    const privacy = { ...(me.privacy ?? DEFAULT_PRIVACY) };
    for (const key of Object.keys(privacy) as (keyof typeof privacy)[]) {
      const value = args[key];
      if (typeof value === "boolean") privacy[key] = value;
    }
    await ctx.db.patch(me._id, {
      privacy,
      lastActiveAt: Date.now(),
    });
    return privacy;
  },
});

/** Counts a profile view, throttled to once per viewer per hour. */
export const addView = mutation({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    const profile = await findByHandle(ctx, handle);
    if (!profile) return null;
    const viewer = await currentProfile(ctx);
    // Guests browse read-only: a page view from a signed-out visitor never
    // writes to the database.
    if (!viewer) return profile.profileViews ?? 0;
    const viewerKey = String(viewer._id);
    const hourBucket = Math.floor(Date.now() / 3600000);
    const key = `view:${profile._id}:${viewerKey}:${hourBucket}`;
    const existing = await ctx.db
      .query("rateLimits")
      .withIndex("by_key", (q) => q.eq("key", key))
      .first();
    if (existing) return profile.profileViews ?? 0;
    await ctx.db.insert("rateLimits", { key, count: 1, windowStart: Date.now() });
    const views = (profile.profileViews ?? 0) + 1;
    await ctx.db.patch(profile._id, { profileViews: views });
    return views;
  },
});

async function visibleProfiles(ctx: ReadCtx, excludeId?: string) {
  const viewer = await currentProfile(ctx);
  const all = await ctx.db.query("profiles").collect();
  const blocked = viewer
    ? await ctx.db
        .query("blocks")
        .withIndex("by_blocker", (q) => q.eq("blockerProfileId", viewer._id))
        .collect()
    : [];
  const blockedIds = new Set(blocked.map((row) => String(row.blockedProfileId)));
  return all.filter((profile) => {
    if (excludeId && profile._id === excludeId) return false;
    if (blockedIds.has(String(profile._id))) return false;
    const privacy = profile.privacy ?? DEFAULT_PRIVACY;
    if (!privacy.profilePublic && String(profile._id) !== String(viewer?._id)) {
      return false;
    }
    return true;
  });
}

export const search = query({
  args: { term: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, { term, limit }) => {
    const needle = term.trim().toLowerCase();
    if (needle.length < 2) return [];
    const profiles = await visibleProfiles(ctx);
    return profiles
      .filter(
        (profile) =>
          profile.handle.includes(needle) ||
          profile.displayName.toLowerCase().includes(needle) ||
          (profile.location ?? "").toLowerCase().includes(needle) ||
          (profile.interests ?? "").toLowerCase().includes(needle) ||
          (profile.favoriteMusic ?? "").toLowerCase().includes(needle),
      )
      .slice(0, Math.min(40, limit ?? 24))
      .map(publicCard);
  },
});

export const browse = query({
  args: {
    sort: v.optional(v.string()),
    scene: v.optional(v.string()),
  },
  handler: async (ctx, { sort, scene }) => {
    const profiles = await visibleProfiles(ctx);
    const filtered = scene && scene !== "all"
      ? profiles.filter((profile) => profile.scene === scene)
      : profiles;
    const sorted = [...filtered];
    if (sort === "active") {
      sorted.sort((a, b) => b.lastActiveAt - a.lastActiveAt);
    } else if (sort === "popular") {
      sorted.sort((a, b) => (b.profileViews ?? 0) - (a.profileViews ?? 0));
    } else {
      sorted.sort((a, b) => b.createdAt - a.createdAt);
    }
    return sorted.slice(0, 48).map(publicCard);
  },
});

export const recommendations = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    const profiles = await visibleProfiles(ctx, me ? String(me._id) : undefined);
    const friendRows = me
      ? await ctx.db
          .query("friendships")
          .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
          .collect()
      : [];
    const friendIds = new Set(friendRows.map((row) => String(row.toProfileId)));

    const recentlyJoined = [...profiles]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 6)
      .map(publicCard);

    const singles = profiles.filter((profile) => !friendIds.has(String(profile._id)));
    const suggested = [...singles]
      .sort((a, b) => b.lastActiveAt - a.lastActiveAt)
      // deterministic shuffle so the list is stable between renders
      .filter((_, index) => index % 2 === 0 || index % 5 === 1)
      .slice(0, 6)
      .map(publicCard);

    const popular = [...profiles]
      .sort((a, b) => (b.profileViews ?? 0) - (a.profileViews ?? 0))
      .slice(0, 6)
      .map(publicCard);

    return { recentlyJoined, suggested, popular };
  },
});

/** Every published theme by a creator, used on creator pages. */
export const creator = query({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    const profile = await findByHandle(ctx, handle);
    if (!profile) return { profile: null, themes: [], friends: 0 };
    const themes = await ctx.db
      .query("themes")
      .withIndex("by_owner", (q) => q.eq("ownerProfileId", profile._id))
      .collect();
    const friendships = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", profile._id))
      .collect();
    return {
      profile: publicCard(profile),
      themes: themes
        .filter((theme) => theme.published)
        .sort((a, b) => b.updatedAt - a.updatedAt),
      friends: friendships.filter((row) => row.status === "accepted").length,
    };
  },
});

export const saveTheme = mutation({
  args: {
    settings: v.optional(v.any()),
    customCss: v.optional(v.string()),
    themeId: v.optional(v.id("themes")),
    creditName: v.optional(v.string()),
    creditCreator: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    const settings: ThemeSettings = normalizeSettings(args.settings);
    if (args.customCss !== undefined) {
      settings.advancedCss = sanitizeScopedCss(args.customCss);
    }
    const css = buildThemeCss(settings, settings.advancedCss);
    await ctx.db.patch(me._id, {
      themeSettings: settings,
      themeCss: css,
      themeId: args.themeId,
      lastActiveAt: Date.now(),
    });
    return { css, settings };
  },
});

export const resetTheme = mutation({
  args: {},
  handler: async (ctx) => {
    const me = await requireProfile(ctx);
    const settings = defaultSettings();
    await ctx.db.patch(me._id, {
      themeSettings: settings,
      themeCss: buildThemeCss(settings),
      themeId: undefined,
    });
    return settings;
  },
});

/* ----------------------------- music ----------------------------- */

export const addPlaylistTrack = mutation({
  args: {
    title: v.string(),
    artist: v.string(),
    url: v.optional(v.string()),
    storageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    const playlist = [...(me.playlist ?? [])];
    if (playlist.length >= 12) {
      throw new Error("A profile playlist holds 12 tracks. Remove one first.");
    }
    let url = (args.url ?? "").trim();
    if (args.storageId) {
      url = (await ctx.storage.getUrl(args.storageId)) ?? "";
    }
    if (!url) throw new Error("Attach an audio file or paste an https link.");
    if (!/^https:\/\/[^\s"'<>]+$/i.test(url)) {
      throw new Error("Audio links must start with https://");
    }
    const title = cleanLine(args.title, 80);
    const artist = cleanLine(args.artist, 80);
    if (!title) throw new Error("Give the track a title.");
    playlist.push({
      title,
      artist: artist || "unknown artist",
      url,
      storageId: args.storageId,
    });
    await ctx.db.patch(me._id, { playlist, lastActiveAt: Date.now() });
    return playlist.length;
  },
});

export const removePlaylistTrack = mutation({
  args: { index: v.number() },
  handler: async (ctx, { index }) => {
    const me = await requireProfile(ctx);
    const playlist = [...(me.playlist ?? [])];
    if (!Number.isInteger(index) || index < 0 || index >= playlist.length) {
      throw new Error("That track is already gone.");
    }
    const [removed] = playlist.splice(index, 1);
    const patch: Record<string, unknown> = { playlist };
    if (
      removed?.url &&
      me.profileSong?.url &&
      me.profileSong.url === removed.url
    ) {
      patch.profileSong = undefined;
    }
    await ctx.db.patch(me._id, patch as never);
    return playlist.length;
  },
});

export const setProfileSong = mutation({
  args: { index: v.number() },
  handler: async (ctx, { index }) => {
    const me = await requireProfile(ctx);
    const playlist = me.playlist ?? [];
    const track = playlist[index];
    if (!track) throw new Error("Pick a track from your playlist.");
    await ctx.db.patch(me._id, {
      profileSong: {
        title: track.title,
        artist: track.artist,
        url: track.url,
        storageId: track.storageId,
      },
      songTitle: track.title,
      songArtist: track.artist,
      lastActiveAt: Date.now(),
    });
    return track.title;
  },
});

/* --------------------------- image upload -------------------------- */

export const setAvatarFromStorage = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    const me = await requireProfile(ctx);
    const url = await ctx.storage.getUrl(storageId);
    if (!url) throw new Error("That upload could not be read back.");
    await ctx.db.patch(me._id, {
      avatarUrl: url,
      avatarStorageId: storageId,
      lastActiveAt: Date.now(),
    });
    return url;
  },
});

export const setBannerFromStorage = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    const me = await requireProfile(ctx);
    const url = await ctx.storage.getUrl(storageId);
    if (!url) throw new Error("That upload could not be read back.");
    await ctx.db.patch(me._id, { bannerUrl: url, lastActiveAt: Date.now() });
    return url;
  },
});

/** Resolves an uploaded file to a URL that themes can reference. */
export const uploadImage = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    await requireProfile(ctx);
    const url = await ctx.storage.getUrl(storageId);
    if (!url) throw new Error("That upload could not be read back.");
    return url;
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireProfile(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const fileUrl = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    return await ctx.storage.getUrl(storageId);
  },
});

/* ---------------------------- blocks ---------------------------- */

export const block = mutation({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const me = await requireProfile(ctx);
    if (me._id === profileId) throw new Error("You can't block yourself.");
    const existing = await ctx.db
      .query("blocks")
      .withIndex("by_blocker", (q) => q.eq("blockerProfileId", me._id))
      .collect();
    if (!existing.some((row) => row.blockedProfileId === profileId)) {
      await ctx.db.insert("blocks", {
        blockerProfileId: me._id,
        blockedProfileId: profileId,
        createdAt: Date.now(),
      });
    }
    // blocking also breaks any friendship
    const rows = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
      .collect();
    const back = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", profileId))
      .collect();
    for (const row of [...rows, ...back]) {
      if (row.toProfileId === profileId || row.toProfileId === me._id) {
        await ctx.db.delete(row._id);
      }
    }
    return true;
  },
});

export const unblock = mutation({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const me = await requireProfile(ctx);
    const rows = await ctx.db
      .query("blocks")
      .withIndex("by_blocker", (q) => q.eq("blockerProfileId", me._id))
      .collect();
    for (const row of rows) {
      if (row.blockedProfileId === profileId) await ctx.db.delete(row._id);
    }
    return true;
  },
});

export const blocked = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return [];
    const rows = await ctx.db
      .query("blocks")
      .withIndex("by_blocker", (q) => q.eq("blockerProfileId", me._id))
      .collect();
    const out = [];
    for (const row of rows) {
      const profile = await ctx.db.get(row.blockedProfileId);
      if (profile) out.push(publicCard(profile));
    }
    return out;
  },
});

export const deleteAccount = mutation({
  args: { confirm: v.string() },
  handler: async (ctx, { confirm }) => {
    const me = await requireProfile(ctx);
    if (confirm.trim().toUpperCase() !== "DELETE") {
      throw new Error('Type DELETE to confirm.');
    }
    const id = me._id;
    const wipe = async (rows: { _id: unknown }[]) => {
      for (const row of rows) await ctx.db.delete(row._id as never);
    };
    await wipe(
      await ctx.db.query("comments").withIndex("by_profile", (q) => q.eq("profileId", id)).collect(),
    );
    await wipe(
      await ctx.db
        .query("testimonials")
        .withIndex("by_profile", (q) => q.eq("profileId", id))
        .collect(),
    );
    await wipe(
      await ctx.db.query("messages").withIndex("by_to", (q) => q.eq("toProfileId", id)).collect(),
    );
    await wipe(
      await ctx.db.query("messages").withIndex("by_from", (q) => q.eq("fromProfileId", id)).collect(),
    );
    await wipe(
      await ctx.db
        .query("notifications")
        .withIndex("by_profile", (q) => q.eq("profileId", id))
        .collect(),
    );
    await wipe(
      await ctx.db.query("friendships").withIndex("by_from", (q) => q.eq("fromProfileId", id)).collect(),
    );
    await wipe(
      await ctx.db.query("friendships").withIndex("by_to", (q) => q.eq("toProfileId", id)).collect(),
    );
    await wipe(
      await ctx.db.query("blogPosts").withIndex("by_author", (q) => q.eq("authorProfileId", id)).collect(),
    );
    await wipe(
      await ctx.db.query("groupMembers").withIndex("by_profile", (q) => q.eq("profileId", id)).collect(),
    );
    await wipe(
      await ctx.db.query("blocks").withIndex("by_blocker", (q) => q.eq("blockerProfileId", id)).collect(),
    );
    await wipe(
      await ctx.db.query("aiMessages").withIndex("by_profile", (q) => q.eq("profileId", id)).collect(),
    );
    await ctx.db.delete(id);
    return true;
  },
});
