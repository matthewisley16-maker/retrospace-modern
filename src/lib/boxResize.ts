/**
 * The arithmetic behind drag-to-resize.
 *
 * Kept apart from the component so the behaviour can be verified without a
 * browser: given where a drag started, how far the pointer has moved and which
 * edge was grabbed, this returns the size the box should have. The component
 * only has to feed it pointer deltas.
 *
 * Edges are named after the compass: "n" is the top edge, "e" the right edge,
 * and "se" the bottom-right corner. A horizontal edge changes only the height,
 * a vertical one only the width, and a corner changes both — which is why a
 * member can make a box taller without its width moving.
 */
import type { CSSProperties } from "react";
import { boxSizeLimits, type BoxSize } from "@/convex/lib/themeCore";

export type ResizeEdge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/** All eight grab points, in the order a keyboard user meets them. */
export const RESIZE_EDGES: ResizeEdge[] = [
  "n",
  "s",
  "e",
  "w",
  "ne",
  "nw",
  "se",
  "sw",
];

/** The browser cursor each grab point asks for. */
export const RESIZE_CURSOR: Record<ResizeEdge, string> = {
  n: "ns-resize",
  s: "ns-resize",
  e: "ew-resize",
  w: "ew-resize",
  ne: "nesw-resize",
  sw: "nesw-resize",
  nw: "nwse-resize",
  se: "nwse-resize",
};

/** Human labels, used in tooltips and screen-reader text. */
export const RESIZE_EDGE_LABEL: Record<ResizeEdge, string> = {
  n: "top edge",
  s: "bottom edge",
  e: "right edge",
  w: "left edge",
  ne: "top right corner",
  nw: "top left corner",
  se: "bottom right corner",
  sw: "bottom left corner",
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * The size a box should have after a drag.
 *
 * `containerWidth` is the space the box's column actually gives it: a box may
 * not be dragged wider than that, so it never spills onto a neighbouring box or
 * pushes it off the page. Width is left untouched by a vertical-only edge (and
 * the same for height), which is what keeps one-axis resizing honest.
 */
export function resizeBoxSize({
  edge,
  start,
  dx,
  dy,
  boxKey,
  containerWidth,
}: {
  edge: ResizeEdge;
  start: { width: number; height: number };
  dx: number;
  dy: number;
  boxKey: string;
  containerWidth?: number;
}): { width: number; height: number } {
  const limits = boxSizeLimits(boxKey);
  const maxWidth = Math.max(
    limits.minWidth,
    Math.min(limits.maxWidth, Math.round(containerWidth ?? limits.maxWidth)),
  );
  const horizontal = edge.includes("e") ? 1 : edge.includes("w") ? -1 : 0;
  const vertical = edge.includes("s") ? 1 : edge.includes("n") ? -1 : 0;

  const width = horizontal
    ? clamp(
        start.width + horizontal * dx,
        limits.minWidth,
        maxWidth,
      )
    : start.width;
  const height = vertical
    ? clamp(start.height + vertical * dy, limits.minHeight, limits.maxHeight)
    : start.height;

  return { width: Math.round(width), height: Math.round(height) };
}

/**
 * The inline style for a saved size. A box with only a width keeps its natural
 * height (and vice versa), and `max-width` keeps any saved size inside the
 * column on a narrow screen.
 */
export function boxSizeStyle(size: BoxSize | undefined): CSSProperties | undefined {
  if (!size || (size.width === undefined && size.height === undefined)) {
    return undefined;
  }
  const style: CSSProperties = { maxWidth: "100%" };
  if (size.width !== undefined) style.width = size.width;
  if (size.height !== undefined) style.height = size.height;
  return style;
}

/**
 * Pushes a size back inside the limits for its box. Used by the keyboard path
 * (and by anything else that computes a size without a pointer drag).
 */
export function clampBoxSize(
  boxKey: string,
  size: BoxSize,
  containerWidth?: number,
): { width?: number; height?: number } {
  const limits = boxSizeLimits(boxKey);
  const maxWidth = Math.max(
    limits.minWidth,
    Math.min(limits.maxWidth, Math.round(containerWidth ?? limits.maxWidth)),
  );
  const next: { width?: number; height?: number } = {};
  if (size.width !== undefined) {
    next.width = Math.round(clamp(size.width, limits.minWidth, maxWidth));
  }
  if (size.height !== undefined) {
    next.height = Math.round(
      clamp(size.height, limits.minHeight, limits.maxHeight),
    );
  }
  return next;
}

/**
 * Keyboard nudges: a little with the arrows, more with Shift held. Right and
 * down grow the box, left and up shrink it, whichever edge has focus.
 */
export function keyboardResize(
  key: string,
  shift: boolean,
): { width: number; height: number } | null {
  const step = shift ? 24 : 8;
  switch (key) {
    case "ArrowLeft":
      return { width: -step, height: 0 };
    case "ArrowRight":
      return { width: step, height: 0 };
    case "ArrowUp":
      return { width: 0, height: -step };
    case "ArrowDown":
      return { width: 0, height: step };
    default:
      return null;
  }
}
