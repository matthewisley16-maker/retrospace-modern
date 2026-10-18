import { useEffect, useRef, useState } from "react";
import type { BoxSize } from "@/convex/lib/themeCore";
import {
  RESIZE_CURSOR,
  RESIZE_EDGES,
  RESIZE_EDGE_LABEL,
  keyboardResize,
  resizeBoxSize,
  type ResizeEdge,
} from "@/lib/boxResize";

/**
 * The eight grab points the visual editor puts around a profile box.
 *
 * They are plain buttons, so a touch screen (which has no hover) and a keyboard
 * can reach them exactly like a mouse. A pointer drag is measured against the
 * box's own rectangle and fed through `resizeBoxSize`, which clamps to the
 * limits for that box: the box follows the pointer, but it can never be dragged
 * to nothing or past the column it lives in.
 */
export function ResizeHandles({
  boxKey,
  boxLabel,
  onResize,
  onSelect,
  onActiveChange,
}: {
  boxKey: string;
  boxLabel: string;
  /** `phase` tells the editor when to take an undo snapshot and when to stop */
  onResize: (size: BoxSize, phase: "start" | "move" | "end" | "cancel") => void;
  onSelect?: () => void;
  /** lets the board know a resize is in progress (so dragging cannot start) */
  onActiveChange?: (active: ResizeEdge | null) => void;
}) {
  const layer = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState<ResizeEdge | null>(null);
  const drag = useRef<{
    edge: ResizeEdge;
    startX: number;
    startY: number;
    start: { width: number; height: number };
    containerWidth: number;
    latest: { width: number; height: number };
    moved: boolean;
  } | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), []);

  function boxElement(): HTMLElement | null {
    return layer.current?.parentElement ?? null;
  }

  function measure(): { width: number; height: number; containerWidth: number } | null {
    const box = boxElement();
    if (!box) return null;
    // the rectangle on screen is the truth: a saved width wider than the column
    // is already clamped by CSS, and starting from the unclamped number would
    // make the first few pixels of the drag do nothing
    const rect = box.getBoundingClientRect();
    const container = box.parentElement?.getBoundingClientRect().width ?? rect.width;
    return {
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      containerWidth: Math.round(container),
    };
  }

  function begin(event: React.PointerEvent<HTMLButtonElement>, edge: ResizeEdge) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const measured = measure();
    if (!measured) return;
    // the box is draggable in the editor (drag to reorder), and a drag started
    // from a handle would fight the resize: keep the gesture for ourselves
    event.preventDefault();
    event.stopPropagation();
    onSelect?.();
    drag.current = {
      edge,
      startX: event.clientX,
      startY: event.clientY,
      start: { width: measured.width, height: measured.height },
      containerWidth: measured.containerWidth,
      latest: { width: measured.width, height: measured.height },
      moved: false,
    };
    setActive(edge);
    onActiveChange?.(edge);
    onResize(
      { width: measured.width, height: measured.height },
      "start",
    );

    const body = document.body;
    const previousCursor = body.style.cursor;
    const previousSelect = body.style.userSelect;
    body.style.cursor = RESIZE_CURSOR[edge];
    body.style.userSelect = "none";

    // one update per animation frame: a busy pointer can fire several events
    // per frame, and applying each one makes the preview stutter
    let frame = 0;
    let pending: { x: number; y: number } | null = null;
    const applyPending = () => {
      frame = 0;
      const state = drag.current;
      const point = pending;
      pending = null;
      if (!state || !point) return;
      const next = resizeBoxSize({
        edge: state.edge,
        start: state.start,
        dx: point.x,
        dy: point.y,
        boxKey,
        containerWidth: state.containerWidth,
      });
      if (
        next.width === state.latest.width &&
        next.height === state.latest.height
      ) {
        return;
      }
      state.latest = next;
      state.moved = true;
      onResize(next, "move");
    };

    const onMove = (moveEvent: PointerEvent) => {
      moveEvent.preventDefault();
      if (!drag.current) return;
      pending = {
        x: moveEvent.clientX - drag.current.startX,
        y: moveEvent.clientY - drag.current.startY,
      };
      if (!frame) frame = window.requestAnimationFrame(applyPending);
    };

    const detach = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      pending = null;
      body.style.cursor = previousCursor;
      body.style.userSelect = previousSelect;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
      cleanup.current = null;
      drag.current = null;
      setActive(null);
      onActiveChange?.(null);
    };

    const finish = (commit: boolean) => {
      // flush a move that is still waiting for its frame, so the gesture ends
      // at the size the pointer is actually asking for
      if (pending) applyPending();
      const state = drag.current;
      detach();
      if (!state) return;
      // a press that never moved is a click on the handle, not a resize: put the
      // box back where it was instead of saving its measured pixel size
      if (!commit || !state.moved) {
        onResize(state.start, "cancel");
        return;
      }
      onResize(state.latest, "end");
    };

    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    const onKey = (keyEvent: KeyboardEvent) => {
      if (keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        finish(false);
      }
    };

    cleanup.current = detach;
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
  }

  function nudge(event: React.KeyboardEvent<HTMLButtonElement>) {
    const delta = keyboardResize(event.key, event.shiftKey);
    if (!delta) return;
    const measured = measure();
    if (!measured) return;
    event.preventDefault();
    event.stopPropagation();
    onSelect?.();
    const next = resizeBoxSize({
      edge: "se",
      start: { width: measured.width, height: measured.height },
      dx: delta.width,
      dy: delta.height,
      boxKey,
      containerWidth: measured.containerWidth,
    });
    onResize(next, "start");
    onResize(next, "end");
  }

  return (
    <div className="ms-resize-layer" ref={layer}>
      {RESIZE_EDGES.map((edge) => (
        <button
          key={edge}
          type="button"
          className={`ms-resize-handle ms-resize-${edge}${
            active === edge ? " is-active" : ""
          }`}
          aria-label={`Resize ${boxLabel} from the ${RESIZE_EDGE_LABEL[edge]}`}
          title={`Drag the ${RESIZE_EDGE_LABEL[edge]} — arrow keys also work`}
          onPointerDown={(event) => begin(event, edge)}
          onKeyDown={nudge}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          onDragStart={(event) => event.preventDefault()}
        >
          <span className="ms-resize-grip" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
