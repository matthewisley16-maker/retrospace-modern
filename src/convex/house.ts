import { internalMutation, internalQuery } from "./_generated/server";
import {
  CURATOR_NAME,
  HOUSE_THEMES,
  houseAssets,
  houseCss,
  houseImageRefs,
  houseSettings,
  type HouseTheme,
} from "./lib/houseThemes";

function fieldsFor(theme: HouseTheme) {
  const settings = houseSettings(theme);
  return {
    name: theme.name,
    description: theme.description,
    category: theme.category,
    tags: theme.tags,
    settings,
    css: houseCss(theme),
    published: true,
    staffPick: true,
    curator: CURATOR_NAME,
    houseKey: theme.key,
    imageRefs: houseImageRefs(theme),
    imageCredits: theme.credits,
    // the face and the song the layout brings to whoever installs it
    assets: houseAssets(theme),
    isDemo: false,
    version: 1,
  };
}

/**
 * Publishes the site's pre-built layouts into the gallery.
 *
 * Idempotent: layouts are matched on `houseKey`, so running it again updates
 * content in place and never duplicates. It deliberately leaves the counters
 * (likes, favourites, installs) and `createdAt` untouched, so re-seeding can
 * never invent engagement. Run from the CLI; nothing calls it at runtime.
 */
export const seed = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("themes").collect();
    const byKey = new Map(
      existing
        .filter((theme) => theme.houseKey)
        .map((theme) => [theme.houseKey as string, theme]),
    );

    let created = 0;
    let updated = 0;
    const now = Date.now();

    for (const theme of HOUSE_THEMES) {
      const row = byKey.get(theme.key);
      const fields = fieldsFor(theme);
      if (row) {
        await ctx.db.patch(row._id, fields);
        updated += 1;
        continue;
      }
      await ctx.db.insert("themes", {
        ...fields,
        likeCount: 0,
        favoriteCount: 0,
        installCount: 0,
        createdAt: now,
        updatedAt: now,
      });
      created += 1;
    }

    return { created, updated, total: HOUSE_THEMES.length };
  },
});

/** Read-only summary of what the official collection currently looks like. */
export const report = internalQuery({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("themes").collect();
    const house = rows.filter((theme) => theme.houseKey);
    return house.map((theme) => ({
      houseKey: theme.houseKey,
      name: theme.name,
      curator: theme.curator,
      published: theme.published,
      ownerProfileId: theme.ownerProfileId ?? null,
      images: theme.imageRefs?.length ?? 0,
      credits: theme.imageCredits?.length ?? 0,
      likeCount: theme.likeCount,
      favoriteCount: theme.favoriteCount,
      installCount: theme.installCount,
    }));
  },
});
