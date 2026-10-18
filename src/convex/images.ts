import { v } from "convex/values";
import { action, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { currentProfile, rateLimit } from "./lib/util";

const OPENVERSE = "https://api.openverse.org/v1/images/";

export type ImageResult = {
  id: string;
  title: string;
  thumbnail: string;
  url: string;
  creator: string;
  creatorUrl: string;
  license: string;
  licenseUrl: string;
  source: string;
  sourceUrl: string;
  width: number | null;
  height: number | null;
};

export const viewer = internalQuery({
  args: {},
  handler: async (ctx) => {
    const profile = await currentProfile(ctx);
    return profile ? { _id: profile._id, handle: profile.handle } : null;
  },
});

export const noteSearch = internalMutation({
  args: { profileId: v.id("profiles"), term: v.string() },
  handler: async (ctx, { profileId, term }) => {
    await rateLimit(ctx, `image-search:${profileId}`, 60, 60 * 60 * 1000);
    await ctx.db.patch(profileId, { lastActiveAt: Date.now() });
    return term.slice(0, 80);
  },
});

function httpsOrEmpty(value: unknown): string {
  if (typeof value !== "string") return "";
  if (!value.startsWith("https://")) return "";
  return value.slice(0, 600);
}

/**
 * Real search results from Openverse (the WordPress open-media index).
 * Every result carries its creator and licence so the UI can show credit.
 */
export const search = action({
  args: { term: v.string(), page: v.optional(v.number()) },
  handler: async (ctx, { term, page }): Promise<ImageResult[]> => {
    const me = await ctx.runQuery(internal.images.viewer, {});
    if (!me) throw new Error("Sign in to search for images.");

    const query = term.trim().slice(0, 80);
    if (query.length < 2) throw new Error("Describe what you're looking for.");

    await ctx.runMutation(internal.images.noteSearch, {
      profileId: me._id,
      term: query,
    });

    const url = `${OPENVERSE}?q=${encodeURIComponent(query)}&page=${Math.max(1, Math.floor(page ?? 1))}&page_size=24&mature=false&license_type=all`;
    let response: Response;
    try {
      response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "RetroSpace/1.0 (profile theme image search)",
        },
      });
    } catch {
      throw new Error(
        "Could not reach the image search service. Check your connection and try again.",
      );
    }
    if (!response.ok) {
      throw new Error(
        `The image search service answered with HTTP ${response.status}. Try again in a moment.`,
      );
    }

    const payload = (await response.json()) as {
      results?: Record<string, unknown>[];
    };
    const results = Array.isArray(payload.results) ? payload.results : [];

    return results
      .map((entry): ImageResult | null => {
        const full = httpsOrEmpty(entry.url);
        const thumb = httpsOrEmpty(entry.thumbnail) || full;
        const landing = httpsOrEmpty(entry.foreign_landing_url);
        if (!full && !thumb) return null;
        return {
          id: String(entry.id ?? "").slice(0, 80),
          title: String(entry.title ?? "Untitled").slice(0, 140),
          thumbnail: thumb,
          url: full || thumb,
          creator: String(entry.creator ?? "unknown creator").slice(0, 80),
          creatorUrl: httpsOrEmpty(entry.creator_url),
          license: String(entry.license ?? "unknown").slice(0, 24),
          licenseUrl: httpsOrEmpty(entry.license_url),
          source: String(entry.source ?? entry.provider ?? "openverse").slice(0, 40),
          sourceUrl: landing,
          width: typeof entry.width === "number" ? entry.width : null,
          height: typeof entry.height === "number" ? entry.height : null,
        };
      })
      .filter((entry): entry is ImageResult => entry !== null);
  },
});

/** Validates a pasted image URL before it is saved into a theme. */
export const checkUrl = action({
  args: { url: v.string() },
  handler: async (ctx, { url }): Promise<{ ok: boolean; url: string; message: string }> => {
    const me = await ctx.runQuery(internal.images.viewer, {});
    if (!me) throw new Error("Sign in first.");
    const candidate = url.trim().slice(0, 600);
    if (!candidate.startsWith("https://")) {
      return { ok: false, url: "", message: "Image links must start with https://" };
    }
    try {
      const response = await fetch(candidate, { method: "HEAD" });
      const type = response.headers.get("content-type") ?? "";
      if (!response.ok) {
        return {
          ok: false,
          url: "",
          message: `That link answered with HTTP ${response.status}.`,
        };
      }
      if (type && !type.startsWith("image/")) {
        return { ok: false, url: "", message: `That link is ${type}, not an image.` };
      }
      return { ok: true, url: candidate, message: "Image found." };
    } catch {
      return {
        ok: false,
        url: "",
        message: "Could not load that image. Check the link and try again.",
      };
    }
  },
});
