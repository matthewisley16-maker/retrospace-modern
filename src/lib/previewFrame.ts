/**
 * How a profile preview is cropped.
 *
 * A preview box is far shorter than a profile page, so only the top of the page
 * fits — but "the top" used to mean "the banner and nothing else", which hid the
 * one thing a visitor recognises: the member's picture and their song. These
 * numbers decide where the crop starts so the name line, the picture and the
 * player stay in view, while always leaving a good strip of the banner.
 */

/** The width the sample page is laid out at, then scaled down to the box. */
export const PREVIEW_PAGE_WIDTH = 1000;
/** Padding plus the name / mood line between the banner and the columns. */
const NAME_LINE_PX = 44;
/** The player box with its label, above the picture ("top") or below it. */
const PLAYER_PX = 112;
/** A crop may trim the banner, but never below this much of it. */
export const MIN_BANNER_KEEP_PX = 56;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export type PreviewFrameMetrics = {
  /** page pixels -> screen pixels */
  scale: number;
  /** where the crop starts, in page pixels from the top of the profile */
  offset: number;
  /** how many page pixels the box can show */
  visiblePx: number;
  /** the iframe's own height: enough page to cover offset + visiblePx */
  pageHeight: number;
};

export function previewFrameMetrics(input: {
  boxWidth: number;
  boxHeight: number;
  bannerHeight: number;
  pictureSize: number;
  playerVisible: boolean;
  pageHeight: number;
}): PreviewFrameMetrics {
  const boxWidth = Math.max(160, input.boxWidth || 320);
  const boxHeight = Math.max(40, input.boxHeight);
  // fit the page width: the box is always filled, the page is never stretched
  const scale = clamp(boxWidth / PREVIEW_PAGE_WIDTH, 0.12, 1);
  const visiblePx = boxHeight / scale;

  const banner = clamp(input.bannerHeight, 40, 400);
  const picture = clamp(input.pictureSize, 80, 320);
  const player = input.playerVisible ? PLAYER_PX : 0;
  // the name line, the picture and the player: the same total whether the player
  // is rendered above the picture ("top") or under it in a column
  const identityBlock = NAME_LINE_PX + picture + player;

  // keep as much of the banner as the window can spare once the identity block
  // is inside — but never less than a recognisable strip, and never more than
  // the banner itself (a short banner is never cropped at all)
  const keep = Math.min(
    banner,
    clamp(visiblePx - identityBlock, MIN_BANNER_KEEP_PX, banner),
  );
  const offset = clamp(
    banner + identityBlock - visiblePx,
    0,
    Math.max(0, banner - keep),
  );

  return {
    scale,
    offset,
    visiblePx,
    pageHeight: Math.max(input.pageHeight, Math.ceil(offset + visiblePx) + 8),
  };
}
