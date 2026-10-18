import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import {
  buildThemeCss,
  defaultSettings,
  normalizeSettings,
} from "./themeCore";

/**
 * Banner storage, kept in one place.
 *
 * The picture a visitor sees comes from the layout settings (compiled into
 * `themeCss`), while account settings shows `bannerUrl`. Writing only one of
 * them is why uploading a banner used to look like nothing happened, so both
 * are written together here.
 */

export async function saveBanner(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  storageId: Id<"_storage">,
) {
  const url = await ctx.storage.getUrl(storageId);
  if (!url) throw new Error("That upload could not be read back from storage.");

  const settings = normalizeSettings(me.themeSettings ?? defaultSettings());
  settings.banner.imageUrl = url;
  const css = buildThemeCss(settings, settings.advancedCss);

  await ctx.db.patch(me._id, {
    bannerUrl: url,
    themeSettings: settings,
    themeCss: css,
    lastActiveAt: Date.now(),
  });
  return { url, css, settings };
}

export async function removeBanner(ctx: MutationCtx, me: Doc<"profiles">) {
  const settings = normalizeSettings(me.themeSettings ?? defaultSettings());
  settings.banner.imageUrl = "";
  const css = buildThemeCss(settings, settings.advancedCss);

  await ctx.db.patch(me._id, {
    bannerUrl: undefined,
    themeSettings: settings,
    themeCss: css,
    lastActiveAt: Date.now(),
  });
  return { cleared: true };
}
