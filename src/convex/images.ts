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

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";

function stripTags(value: unknown): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function commonsFilePage(title: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(
    title.replace(/^File:/, "").replace(/ /g, "_"),
  )}`;
}

/**
 * Wikimedia Commons search. Needs no API key and no account: the file pages
 * and their licence metadata are public, so every result can be credited
 * properly (creator, licence, source page).
 */
export const searchCommons = action({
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

    const offset = (Math.max(1, Math.floor(page ?? 1)) - 1) * 20;
    const url =
      `${COMMONS_API}?action=query&format=json&origin=*&generator=search` +
      `&gsrsearch=${encodeURIComponent(`filetype:bitmap ${query}`)}` +
      `&gsrlimit=20&gsroffset=${offset}&gsrnamespace=6` +
      `&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=400`;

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
        "Could not reach Wikimedia Commons. Check your connection and try again.",
      );
    }
    if (!response.ok) {
      throw new Error(
        `Wikimedia Commons answered with HTTP ${response.status}. Try again in a moment.`,
      );
    }

    const payload = (await response.json()) as {
      query?: { pages?: Record<string, unknown> };
    };
    const pages = Object.values(payload.query?.pages ?? {});

    return pages
      .map((raw): ImageResult | null => {
        const entry = raw as {
          title?: unknown;
          imageinfo?: Record<string, unknown>[];
        };
        const info = (entry.imageinfo ?? [])[0];
        if (!info) return null;
        const meta = (info.extmetadata ?? {}) as Record<
          string,
          { value?: unknown }
        >;
        const title = stripTags(entry.title).replace(/^File:/, "");
        const full = httpsOrEmpty(String(info.url ?? "").split("?")[0]);
        const thumb = httpsOrEmpty(String(info.thumburl ?? "").split("?")[0]);
        if (!full && !thumb) return null;
        return {
          id: String(info.descriptionurl ?? full ?? title).slice(0, 80),
          title: title.slice(0, 140) || "Untitled",
          thumbnail: thumb || full,
          url: full || thumb,
          creator: stripTags(meta.Artist?.value).slice(0, 80) || "unknown creator",
          creatorUrl: "",
          license: stripTags(meta.LicenseShortName?.value).slice(0, 40) || "check the file page",
          licenseUrl: httpsOrEmpty(stripTags(meta.LicenseUrl?.value)),
          source: "wikimedia commons",
          sourceUrl: commonsFilePage(title),
          width: typeof info.width === "number" ? info.width : null,
          height: typeof info.height === "number" ? info.height : null,
        };
      })
      .filter((entry): entry is ImageResult => entry !== null);
  },
});

function googleConfig() {
  const key = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_ID;
  return { key, cx, configured: Boolean(key && cx) };
}

/**
 * Which image sources are actually usable on this deployment. The editor uses
 * this to avoid promising a search that is not connected.
 */
export const providers = action({
  args: {},
  handler: async () => {
    const google = googleConfig();
    return {
      openverse: true,
      // keyless, real search — no API key or account needed
      commons: true,
      google: google.configured,
      // Pinterest's API needs approved app access, so we link out instead of
      // pretending an unauthenticated search endpoint exists.
      pinterest: false,
      pinterestLinks: true,
      googleImagesLinks: true,
      keyless: ["openverse", "commons"],
      requiredEnv: {
        google: ["GOOGLE_CSE_API_KEY", "GOOGLE_CSE_ID"],
        pinterest: ["PINTEREST_ACCESS_TOKEN (requires approved Pinterest API access)"],
      },
    };
  },
});

/**
 * Google Programmable Search image results. Requires GOOGLE_CSE_API_KEY and
 * GOOGLE_CSE_ID on the Convex deployment; throws a clear message otherwise.
 */
export const searchGoogle = action({
  args: { term: v.string(), page: v.optional(v.number()) },
  handler: async (ctx, { term, page }): Promise<ImageResult[]> => {
    const me = await ctx.runQuery(internal.images.viewer, {});
    if (!me) throw new Error("Sign in to search for images.");

    const query = term.trim().slice(0, 80);
    if (query.length < 2) throw new Error("Describe what you're looking for.");

    const google = googleConfig();
    if (!google.configured) {
      throw new Error(
        "Google image search is not configured on this deployment. Add GOOGLE_CSE_API_KEY and GOOGLE_CSE_ID to the Convex environment (a Programmable Search Engine with image search enabled), then try again. You can still use Openverse, paste an image link, or upload a file.",
      );
    }

    const start = (Math.max(1, Math.floor(page ?? 1)) - 1) * 10 + 1;
    const url =
      `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(google.key!)}` +
      `&cx=${encodeURIComponent(google.cx!)}&q=${encodeURIComponent(query)}` +
      `&searchType=image&num=10&start=${start}&safe=active`;

    let response: Response;
    try {
      response = await fetch(url, { headers: { Accept: "application/json" } });
    } catch {
      throw new Error("Could not reach Google image search. Try again.");
    }
    if (!response.ok) {
      throw new Error(
        `Google image search answered with HTTP ${response.status}. Check the API key, the search engine id and the quota.`,
      );
    }

    const payload = (await response.json()) as {
      items?: Record<string, unknown>[];
    };
    const items = Array.isArray(payload.items) ? payload.items : [];

    return items
      .map((entry): ImageResult | null => {
        const image = (entry.image ?? {}) as Record<string, unknown>;
        const full = httpsOrEmpty(entry.link);
        const thumb = httpsOrEmpty(image.thumbnailLink) || full;
        const landing = httpsOrEmpty(image.contextLink);
        if (!full && !thumb) return null;
        return {
          id: String(entry.cacheId ?? full).slice(0, 80),
          title: String(entry.title ?? "Untitled").slice(0, 140),
          thumbnail: thumb,
          url: full || thumb,
          creator: String(entry.displayLink ?? "unknown source").slice(0, 80),
          creatorUrl: landing,
          license: "check the source",
          licenseUrl: "",
          source: "google",
          sourceUrl: landing,
          width: typeof image.width === "number" ? image.width : null,
          height: typeof image.height === "number" ? image.height : null,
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
