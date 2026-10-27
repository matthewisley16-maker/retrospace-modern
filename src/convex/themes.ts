import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import {
  clean,
  cleanLine,
  currentProfile,
  notify,
  rateLimit,
  requireProfile,
  type ReadCtx,
} from "./lib/util";
import {
  buildThemeCss,
  normalizeSettings,
  safeImageUrl,
  safeLinkUrl,
  sanitizeScopedCss,
  withMemberBoxSizes,
  withMemberCode,
  type ThemeCategory,
  type ThemeSettings,
} from "./lib/themeCore";

/** Keeps only safe https image references, for credit + reuse. */
function cleanImageRefs(raw: string[] | undefined): string[] {
  const out: string[] = [];
  for (const value of raw ?? []) {
    const url = safeImageUrl(value);
    if (url && !out.includes(url)) out.push(url);
    if (out.length >= 12) break;
  }
  return out;
}

const imageCreditValidator = v.object({
  url: v.string(),
  title: v.string(),
  creator: v.string(),
  license: v.string(),
  licenseUrl: v.string(),
  sourceUrl: v.string(),
});

/** Attribution a member collected while picking pictures (search or link import). */
function cleanImageCredits(
  raw: { url: string; title: string; creator: string; license: string; licenseUrl: string; sourceUrl: string }[] | undefined,
) {
  const out: {
    url: string;
    title: string;
    creator: string;
    license: string;
    licenseUrl: string;
    sourceUrl: string;
  }[] = [];
  for (const credit of raw ?? []) {
    const url = safeImageUrl(credit?.url);
    if (!url) continue;
    out.push({
      url,
      title: cleanLine(credit.title, 90),
      creator: cleanLine(credit.creator, 90),
      license: cleanLine(credit.license, 48),
      licenseUrl: safeLinkUrl(credit.licenseUrl),
      sourceUrl: safeLinkUrl(credit.sourceUrl),
    });
    if (out.length >= 12) break;
  }
  return out;
}
import { publicCard } from "./profiles";
import { THEME_CATEGORIES } from "./lib/themeCore";
import {
  resolveThemeSong,
  snapshotThemeAssets,
  themeAssetPatch,
  themeAssetsFor,
} from "./lib/themeAssets";
import { resolvePlaylist } from "./lib/music";

function assertCategory(value: string): ThemeCategory {
  if (!(THEME_CATEGORIES as readonly string[]).includes(value)) {
    throw new Error("Pick a theme category from the list.");
  }
  return value as ThemeCategory;
}

/** The member who wrote a layout, or null for the site's own pre-built ones. */
async function ownerCard(ctx: ReadCtx, ownerId: Id<"profiles"> | undefined) {
  if (!ownerId) return null;
  const profile = await ctx.db.get(ownerId);
  return profile ? publicCard(profile) : null;
}


function summarize(
  theme: {
    _id: Id<"themes">;
    name: string;
    description: string;
    category: string;
    tags: string[];
    likeCount: number;
    favoriteCount: number;
    installCount: number;
    published: boolean;
    staffPick: boolean;
    version: number;
    remixOfName?: string;
    remixOfCreator?: string;
    curator?: string;
    createdAt: number;
    updatedAt: number;
    settings: ThemeSettings;
    css: string;
  },
  owner: ReturnType<typeof publicCard> | null,
  viewerFlags: { liked?: boolean; favorited?: boolean; installed?: boolean } = {},
  /** the layout's bundled pictures and songs (see themeAssetsFor) */
  assets?: Doc<"themes">["assets"],
) {
  // older house layouts predate the design tokens; normalising here gives the
  // gallery card the same complete theme the profile would receive
  const previewSettings = normalizeSettings(theme.settings);
  return {
    _id: theme._id,
    name: theme.name,
    description: theme.description,
    category: theme.category,
    tags: theme.tags,
    likeCount: theme.likeCount,
    favoriteCount: theme.favoriteCount,
    installCount: theme.installCount,
    published: theme.published,
    staffPick: theme.staffPick,
    version: theme.version,
    remixOfName: theme.remixOfName ?? null,
    remixOfCreator: theme.remixOfCreator ?? null,
    curator: theme.curator ?? null,
    createdAt: theme.createdAt,
    updatedAt: theme.updatedAt,
    preview: {
      colors: previewSettings.colors,
      fonts: previewSettings.fonts,
      background: previewSettings.background,
      banner: previewSettings.banner,
      boxes: previewSettings.boxes,
      // the gallery card should look like the published layout, pictures
      // included: the picture, the song and the column split are part of what a
      // visitor recognises, so they travel with the card too
      profilePic: previewSettings.profilePic,
      musicPlayer: previewSettings.musicPlayer,
      layout: previewSettings.layout,
      decorations: previewSettings.decorations.slice(0, 12),
      effects: previewSettings.effects,
      design: previewSettings.design,
    },
    // the pictures and songs bundled with the layout, in the small shape a
    // gallery card needs: its face, and what it will bring to your profile
    assets: {
      avatarUrl: assets?.avatarUrl ?? "",
      song: assets?.profileSong
        ? {
            title: assets.profileSong.title,
            artist: assets.profileSong.artist,
          }
        : null,
      songCount: assets?.playlist?.length ?? 0,
    },
    owner,
    ...viewerFlags,
  };
}

export const gallery = query({
  args: {
    category: v.optional(v.string()),
    sort: v.optional(v.string()),
    term: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { category, sort, term, limit }) => {
    const viewer = await currentProfile(ctx);
    const rows = await ctx.db
      .query("themes")
      .withIndex("by_gallery", (q) => q.eq("published", true))
      .collect();

    const needle = (term ?? "").trim().toLowerCase();
    let filtered = rows;
    if (category && category !== "all") {
      filtered = filtered.filter((theme) => theme.category === category);
    }
    if (needle) {
      filtered = filtered.filter(
        (theme) =>
          theme.name.toLowerCase().includes(needle) ||
          theme.description.toLowerCase().includes(needle) ||
          theme.tags.some((tag) => tag.toLowerCase().includes(needle)) ||
          theme.category.includes(needle),
      );
    }

    switch (sort) {
      case "popular":
        filtered = [...filtered].sort((a, b) => b.likeCount + b.installCount - (a.likeCount + a.installCount));
        break;
      case "trending": {
        const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 30;
        filtered = [...filtered].sort((a, b) => {
          const aScore = (a.updatedAt > cutoff ? 3 : 0) + a.likeCount * 2 + a.installCount * 3;
          const bScore = (b.updatedAt > cutoff ? 3 : 0) + b.likeCount * 2 + b.installCount * 3;
          return bScore - aScore;
        });
        break;
      }
      case "staff":
        filtered = [...filtered].sort(
          (a, b) => Number(b.staffPick) - Number(a.staffPick) || b.updatedAt - a.updatedAt,
        );
        break;
      case "updated":
        filtered = [...filtered].sort((a, b) => b.updatedAt - a.updatedAt);
        break;
      default:
        filtered = [...filtered].sort((a, b) => b.createdAt - a.createdAt);
    }

    const liked = new Set<string>();
    const favorited = new Set<string>();
    if (viewer) {
      const likes = await ctx.db
        .query("themeLikes")
        .withIndex("by_profile", (q) => q.eq("profileId", viewer._id))
        .collect();
      likes.forEach((row) => liked.add(String(row.themeId)));
      const favs = await ctx.db
        .query("themeFavorites")
        .withIndex("by_profile", (q) => q.eq("profileId", viewer._id))
        .collect();
      favs.forEach((row) => favorited.add(String(row.themeId)));
    }

    const capped = filtered.slice(0, Math.min(60, limit ?? 36));
    const out = [];
    for (const theme of capped) {
      out.push(
        summarize(
          theme,
          await ownerCard(ctx, theme.ownerProfileId),
          {
            liked: liked.has(String(theme._id)),
            favorited: favorited.has(String(theme._id)),
          },
          await themeAssetsFor(ctx, theme),
        ),
      );
    }
    return out;
  },
});

export const categories = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("themes")
      .withIndex("by_gallery", (q) => q.eq("published", true))
      .collect();
    const counts = new Map<string, number>();
    for (const theme of rows) {
      counts.set(theme.category, (counts.get(theme.category) ?? 0) + 1);
    }
    return THEME_CATEGORIES.map((category) => ({
      category,
      count: counts.get(category) ?? 0,
    }));
  },
});

export const byId = query({
  args: { themeId: v.id("themes") },
  handler: async (ctx, { themeId }) => {
    const theme = await ctx.db.get(themeId);
    if (!theme) return null;
    const viewer = await currentProfile(ctx);
    let liked = false;
    let favorited = false;
    let installed = false;
    if (viewer) {
      const likes = await ctx.db
        .query("themeLikes")
        .withIndex("by_theme", (q) => q.eq("themeId", themeId))
        .collect();
      liked = likes.some((row) => row.profileId === viewer._id);
      const favs = await ctx.db
        .query("themeFavorites")
        .withIndex("by_theme", (q) => q.eq("themeId", themeId))
        .collect();
      favorited = favs.some((row) => row.profileId === viewer._id);
      const installs = await ctx.db
        .query("themeInstalls")
        .withIndex("by_theme", (q) => q.eq("themeId", themeId))
        .collect();
      installed = installs.some((row) => row.profileId === viewer._id);
    }
    const versions = await ctx.db
      .query("themeVersions")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    // the layout's own pictures and songs, with fresh audio URLs so the
    // preview plays the creator's track rather than a sample
    const bundled = await themeAssetsFor(ctx, theme);
    const assets = bundled
      ? {
          avatarUrl: bundled.avatarUrl ?? "",
          playlist: await resolvePlaylist(ctx, bundled.playlist ?? []),
          song: await resolveThemeSong(ctx, bundled),
        }
      : null;
    return {
      theme: { ...theme, settings: normalizeSettings(theme.settings), assets },
      owner: await ownerCard(ctx, theme.ownerProfileId),
      liked,
      favorited,
      installed,
      isOwner: Boolean(viewer && viewer._id === theme.ownerProfileId),
      versionCount: versions.length,
      versions: versions
        .sort((a, b) => b.version - a.version)
        .slice(0, 10)
        .map((row) => ({
          _id: row._id,
          version: row.version,
          note: row.note,
          createdAt: row.createdAt,
        })),
    };
  },
});

export const mine = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    if (!me) return { themes: [], favorites: [] };
    const rows = await ctx.db
      .query("themes")
      .withIndex("by_owner", (q) => q.eq("ownerProfileId", me._id))
      .collect();
    const owner = publicCard(me);
    const themes = [];
    for (const theme of rows.sort((a, b) => b.updatedAt - a.updatedAt)) {
      themes.push(summarize(theme, owner, {}, await themeAssetsFor(ctx, theme)));
    }

    const favRows = await ctx.db
      .query("themeFavorites")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .collect();
    const favorites = [];
    for (const row of favRows) {
      const theme = await ctx.db.get(row.themeId);
      if (theme) {
        favorites.push(
          summarize(
            theme,
            await ownerCard(ctx, theme.ownerProfileId),
            {},
            await themeAssetsFor(ctx, theme),
          ),
        );
      }
    }
    return { themes, favorites };
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    category: v.string(),
    tags: v.optional(v.array(v.string())),
    settings: v.optional(v.any()),
    customCss: v.optional(v.string()),
    publish: v.optional(v.boolean()),
    remixOf: v.optional(v.id("themes")),
    imageRefs: v.optional(v.array(v.string())),
    imageCredits: v.optional(v.array(imageCreditValidator)),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `theme-create:${me._id}`, 20, 60 * 60 * 1000);
    const name = cleanLine(args.name, 60);
    if (name.length < 3) throw new Error("Give your layout a name (3+ characters).");
    const settings = normalizeSettings(args.settings);
    if (args.customCss !== undefined) {
      settings.advancedCss = sanitizeScopedCss(args.customCss);
    }
    const css = buildThemeCss(settings, settings.advancedCss);

    let remixOfName: string | undefined;
    let remixOfCreator: string | undefined;
    if (args.remixOf) {
      const original = await ctx.db.get(args.remixOf);
      if (original) {
        remixOfName = original.name;
        remixOfCreator = original.curator
          ? original.curator
          : (await ctx.db.get(original.ownerProfileId!))?.handle;
      }
    }

    const now = Date.now();
    const themeId = await ctx.db.insert("themes", {
      ownerProfileId: me._id,
      name,
      description: clean(args.description ?? "", 400),
      category: assertCategory(args.category),
      tags: (args.tags ?? []).slice(0, 6).map((tag) => cleanLine(tag, 20)),
      settings,
      css,
      published: Boolean(args.publish),
      staffPick: false,
      likeCount: 0,
      favoriteCount: 0,
      installCount: 0,
      remixOf: args.remixOf,
      remixOfName,
      remixOfCreator,
      imageRefs: cleanImageRefs(args.imageRefs),
      imageCredits: cleanImageCredits(args.imageCredits),
      // publishing bundles the creator's own picture and songs with the layout
      assets: snapshotThemeAssets(me),
      version: 1,
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("themeVersions", {
      themeId,
      version: 1,
      note: "Initial version",
      css,
      settings,
      createdAt: now,
    });
    return themeId;
  },
});

export const update = mutation({
  args: {
    themeId: v.id("themes"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    settings: v.optional(v.any()),
    customCss: v.optional(v.string()),
    publish: v.optional(v.boolean()),
    note: v.optional(v.string()),
    imageRefs: v.optional(v.array(v.string())),
    imageCredits: v.optional(v.array(imageCreditValidator)),
  },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    const theme = await ctx.db.get(args.themeId);
    if (!theme) throw new Error("That layout no longer exists.");
    if (theme.ownerProfileId !== me._id) {
      throw new Error("You can only edit your own layouts. Make a copy instead.");
    }
    await rateLimit(ctx, `theme-update:${me._id}`, 120, 60 * 60 * 1000);

    const settings = normalizeSettings(args.settings ?? theme.settings);
    if (args.customCss !== undefined) {
      settings.advancedCss = sanitizeScopedCss(args.customCss);
    }
    const css = buildThemeCss(settings, settings.advancedCss);
    const version = theme.version + 1;
    const now = Date.now();

    await ctx.db.patch(args.themeId, {
      name: args.name !== undefined ? cleanLine(args.name, 60) || theme.name : theme.name,
      description:
        args.description !== undefined ? clean(args.description, 400) : theme.description,
      category: args.category !== undefined ? assertCategory(args.category) : theme.category,
      tags: args.tags !== undefined ? args.tags.slice(0, 6).map((tag) => cleanLine(tag, 20)) : theme.tags,
      settings,
      css,
      published: args.publish ?? theme.published,
      imageRefs:
        args.imageRefs !== undefined ? cleanImageRefs(args.imageRefs) : theme.imageRefs,
      imageCredits:
        args.imageCredits !== undefined
          ? cleanImageCredits(args.imageCredits)
          : theme.imageCredits,
      // refresh the bundled picture and songs from the member's own profile,
      // so publishing after changing them ships the current ones
      assets: snapshotThemeAssets(me),
      version,
      updatedAt: now,
    });
    await ctx.db.insert("themeVersions", {
      themeId: args.themeId,
      version,
      note: cleanLine(args.note ?? "Saved from the editor", 60),
      css,
      settings,
      createdAt: now,
    });
    return { css, version, settings };
  },
});

export const setPublished = mutation({
  args: { themeId: v.id("themes"), published: v.boolean() },
  handler: async (ctx, { themeId, published }) => {
    const me = await requireProfile(ctx);
    const theme = await ctx.db.get(themeId);
    if (!theme) throw new Error("That layout no longer exists.");
    if (theme.ownerProfileId !== me._id) throw new Error("That isn't your layout.");
    await ctx.db.patch(themeId, { published, updatedAt: Date.now() });
    return true;
  },
});

export const duplicate = mutation({
  args: { themeId: v.id("themes"), name: v.optional(v.string()) },
  handler: async (ctx, { themeId, name }) => {
    const me = await requireProfile(ctx);
    await rateLimit(ctx, `theme-copy:${me._id}`, 40, 60 * 60 * 1000);
    const theme = await ctx.db.get(themeId);
    if (!theme) throw new Error("That layout no longer exists.");
    const now = Date.now();
    const settings = normalizeSettings(theme.settings);
    const copyName = cleanLine(name ?? `${theme.name} (my copy)`, 60);
    const creator =
      !theme.ownerProfileId || theme.ownerProfileId === me._id
        ? null
        : await ctx.db.get(theme.ownerProfileId);
    const newId = await ctx.db.insert("themes", {
      ownerProfileId: me._id,
      name: copyName,
      description: theme.description,
      category: theme.category,
      tags: theme.tags,
      settings,
      css: buildThemeCss(settings, settings.advancedCss),
      published: false,
      staffPick: false,
      likeCount: 0,
      favoriteCount: 0,
      installCount: 0,
      remixOf: theme._id,
      remixOfName: theme.name,
      remixOfCreator: creator?.handle ?? theme.curator,
      imageCredits: theme.imageCredits,
      imageRefs: theme.imageRefs,
      assets: await themeAssetsFor(ctx, theme),
      version: 1,
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("themeVersions", {
      themeId: newId,
      version: 1,
      note: `Copied from ${theme.name}`,
      css: buildThemeCss(settings, settings.advancedCss),
      settings,
      createdAt: now,
    });
    return newId;
  },
});

/** Installs a theme: applies it to your profile and counts the install. */
export const useTheme = mutation({
  args: { themeId: v.id("themes") },
  handler: async (ctx, { themeId }) => {
    const me = await requireProfile(ctx);
    const theme = await ctx.db.get(themeId);
    if (!theme) throw new Error("That layout no longer exists.");
    // a stored size no longer fitting the new theme is clamped rather than
    // silently discarded
    const settings = withMemberCode(
      withMemberBoxSizes(
        normalizeSettings(theme.settings),
        me.themeSettings,
      ),
      me.themeSettings,
    );
    const css = buildThemeCss(settings, settings.advancedCss);
    await ctx.db.patch(me._id, {
      themeId,
      themeSettings: settings,
      themeCss: css,
      // the layout's pictures and music come with it: its profile picture
      // replaces yours and its songs are added to your library
      ...themeAssetPatch(me, await themeAssetsFor(ctx, theme)),
      lastActiveAt: Date.now(),
    });
    // one install per member per layout — re-applying never inflates the count
    const installs = await ctx.db
      .query("themeInstalls")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    if (!installs.some((row) => row.profileId === me._id)) {
      await ctx.db.insert("themeInstalls", {
        themeId,
        profileId: me._id,
        copiedThemeId: themeId,
        createdAt: Date.now(),
      });
      await ctx.db.patch(themeId, { installCount: theme.installCount + 1 });
    }
    // the site's own pre-built layouts belong to no member, so there is
    // nobody to notify
    if (theme.ownerProfileId && theme.ownerProfileId !== me._id) {
      await notify(ctx, {
        profileId: theme.ownerProfileId,
        kind: "theme",
        text: `${me.displayName} is now using your layout "${theme.name}".`,
        href: `/themes/${themeId}`,
        actorProfileId: me._id,
      });
    }
    return { settings, css };
  },
});

export const toggleLike = mutation({
  args: { themeId: v.id("themes") },
  handler: async (ctx, { themeId }) => {
    const me = await requireProfile(ctx);
    const theme = await ctx.db.get(themeId);
    if (!theme) throw new Error("That layout no longer exists.");
    const rows = await ctx.db
      .query("themeLikes")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    const existing = rows.find((row) => row.profileId === me._id);
    if (existing) {
      await ctx.db.delete(existing._id);
      await ctx.db.patch(themeId, { likeCount: Math.max(0, theme.likeCount - 1) });
      return { liked: false };
    }
    await ctx.db.insert("themeLikes", {
      themeId,
      profileId: me._id,
      createdAt: Date.now(),
    });
    await ctx.db.patch(themeId, { likeCount: theme.likeCount + 1 });
    return { liked: true };
  },
});

export const toggleFavorite = mutation({
  args: { themeId: v.id("themes") },
  handler: async (ctx, { themeId }) => {
    const me = await requireProfile(ctx);
    const theme = await ctx.db.get(themeId);
    if (!theme) throw new Error("That layout no longer exists.");
    const rows = await ctx.db
      .query("themeFavorites")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    const existing = rows.find((row) => row.profileId === me._id);
    if (existing) {
      await ctx.db.delete(existing._id);
      await ctx.db.patch(themeId, {
        favoriteCount: Math.max(0, theme.favoriteCount - 1),
      });
      return { favorited: false };
    }
    await ctx.db.insert("themeFavorites", {
      themeId,
      profileId: me._id,
      createdAt: Date.now(),
    });
    await ctx.db.patch(themeId, { favoriteCount: theme.favoriteCount + 1 });
    return { favorited: true };
  },
});

export const remove = mutation({
  args: { themeId: v.id("themes") },
  handler: async (ctx, { themeId }) => {
    const me = await requireProfile(ctx);
    const theme = await ctx.db.get(themeId);
    if (!theme) return false;
    if (theme.ownerProfileId !== me._id) throw new Error("That isn't your layout.");
    const versions = await ctx.db
      .query("themeVersions")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    for (const row of versions) await ctx.db.delete(row._id);
    const likes = await ctx.db
      .query("themeLikes")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    for (const row of likes) await ctx.db.delete(row._id);
    const favs = await ctx.db
      .query("themeFavorites")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    for (const row of favs) await ctx.db.delete(row._id);
    // members who installed the layout already carry a copy of its look in
    // their own themeSettings, so only the install record and the link back to
    // this layout go away — their profile keeps looking the same
    const installs = await ctx.db
      .query("themeInstalls")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    for (const row of installs) {
      const profile = await ctx.db.get(row.profileId);
      if (profile && profile.themeId === themeId) {
        await ctx.db.patch(row.profileId, { themeId: undefined });
      }
      await ctx.db.delete(row._id);
    }
    await ctx.db.delete(themeId);
    return true;
  },
});

export const restoreVersion = mutation({
  args: { themeId: v.id("themes"), version: v.number() },
  handler: async (ctx, { themeId, version }) => {
    const me = await requireProfile(ctx);
    const theme = await ctx.db.get(themeId);
    if (!theme) throw new Error("That layout no longer exists.");
    if (theme.ownerProfileId !== me._id) throw new Error("That isn't your layout.");
    const rows = await ctx.db
      .query("themeVersions")
      .withIndex("by_theme", (q) => q.eq("themeId", themeId))
      .collect();
    const target = rows.find((row) => row.version === version);
    if (!target) throw new Error("That version is gone.");
    const settings = normalizeSettings(target.settings);
    const css = buildThemeCss(settings, settings.advancedCss);
    await ctx.db.patch(themeId, {
      settings,
      css,
      version: theme.version + 1,
      updatedAt: Date.now(),
    });
    await ctx.db.insert("themeVersions", {
      themeId,
      version: theme.version + 1,
      note: `Restored version ${version}`,
      css,
      settings,
      createdAt: Date.now(),
    });
    return { settings, css };
  },
});

export const exportCss = query({
  args: { themeId: v.id("themes") },
  handler: async (ctx, { themeId }) => {
    const theme = await ctx.db.get(themeId);
    if (!theme) return null;
    return { name: theme.name, css: theme.css };
  },
});
