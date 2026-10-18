/**
 * Turning a pasted link into a usable picture URL.
 *
 * Members paste all kinds of links: a direct image address, or the page that
 * shows the picture (a Pinterest pin, a blog post, a Tumblr post…). Pinterest
 * pin pages expose the picture through their Open Graph metadata, so a pasted
 * pin link can be resolved to the real image server-side — no API key, no
 * Pinterest app review needed.
 *
 * Everything here is a pure string function so it can be tested against real
 * page HTML; the network part lives in the `images.resolveLink` action.
 */

/** Meta names that hold the "main picture" of a page, best first. */
const IMAGE_META = [
  "og:image:secure_url",
  "og:image",
  "twitter:image",
  "twitter:image:src",
];

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#0?38;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

/** Normalises a URL found in page markup: entities, protocol-relative, https. */
export function normaliseUrl(raw: string | undefined | null): string {
  if (!raw) return "";
  let url = decodeEntities(raw.trim());
  if (url.startsWith("//")) url = `https:${url}`;
  if (!url.startsWith("https://")) return "";
  return url.slice(0, 600);
}

/** True when a URL is safe to store in a theme as a picture. */
export function isDirectImageUrl(raw: string): boolean {
  const url = normaliseUrl(raw);
  if (!url) return false;
  if (/\.(jpe?g|png|gif|webp|avif|bmp)(\?|#|$)/i.test(url)) return true;
  // CDNs like i.pinimg.com often serve pictures without a file extension
  return /(^|\/\/)(i\.pinimg\.com|pbs\.twimg\.com|images\.unsplash\.com|cdninstagram\.com|imgur\.com|media\.tumblr\.com)\//i.test(
    url,
  );
}

/** A response we can use directly as a picture. */
export function looksLikeImageResponse(contentType: string): boolean {
  return /^\s*image\//i.test(contentType);
}

/** Pages that need the "the picture is inside this page" path. */
export function isGalleryPage(url: string): boolean {
  return /pinterest\.|weheartit\.com|tumblr\.com|t\.umblr\.com|deviantart\.com|flickr\.com|imgur\.com\/a\//i.test(
    url,
  );
}

/** A URL we would actually put in a theme: https, raster, not an icon file. */
export function isPictureCandidate(raw: string): boolean {
  const url = normaliseUrl(raw);
  if (!url) return false;
  if (/^data:/i.test(url)) return false;
  return !/\.(svg|ico)(\?|#|$)/i.test(url);
}

function findMetaImage(html: string, names: string[]): string {
  for (const name of names) {
    // attribute order varies: content…name, name…content
    const patterns = [
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${name}["'][^>]*?content=["']([^"']+)["']`,
        "i",
      ),
      new RegExp(
        `<meta[^>]+content=["']([^"']+)["'][^>]*?(?:property|name)=["']${name}["']`,
        "i",
      ),
    ];
    for (const pattern of patterns) {
      const match = html.match(pattern);
      const url = normaliseUrl(match?.[1]);
      if (url && isPictureCandidate(url)) return url;
    }
  }
  return "";
}

function findLinkRelImage(html: string): string {
  const match = html.match(
    /<link[^>]+rel=["']image_src["'][^>]*href=["']([^"']+)["']/i,
  );
  const url = normaliseUrl(match?.[1]);
  return url && isPictureCandidate(url) ? url : "";
}

/** Last resort: the biggest-looking <img> on the page. */
function findInlineImage(html: string): string {
  const candidates: { url: string; score: number }[] = [];
  const re = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let match: RegExpExecArray | null;
  let count = 0;
  while ((match = re.exec(html)) && count < 200) {
    count += 1;
    const url = normaliseUrl(match[1]);
    if (!url) continue;
    if (/\.svg(\?|#|$)/i.test(url) || /favicon|sprite|logo|avatar|icon/i.test(url)) {
      continue;
    }
    const tag = match[0];
    const width = Number(tag.match(/width=["']?(\d+)/i)?.[1] ?? 0);
    const height = Number(tag.match(/height=["']?(\d+)/i)?.[1] ?? 0);
    candidates.push({ url, score: width * height || 1 });
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.url ?? "";
}

/**
 * Finds the picture a page is showing: Open Graph first (what Pinterest, Tumblr
 * and most blogs use), then the legacy `link rel=image_src`, then the largest
 * inline image.
 */
export function pickPageImage(html: string): string {
  if (!html) return "";
  return (
    findMetaImage(html, IMAGE_META) ||
    findLinkRelImage(html) ||
    findInlineImage(html)
  );
}

/** Trims a page down to a size we are willing to scan. */
export function clipBody(html: string, max = 600_000): string {
  return html.slice(0, max);
}
