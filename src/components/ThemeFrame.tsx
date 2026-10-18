import { sampleProfileHtml, type SampleData } from "@/lib/sampleProfile";
import { defaultSettings, type ThemeSettings } from "@/convex/lib/themeCore";
import { PREVIEW_PAGE_WIDTH, previewFrameMetrics } from "@/lib/previewFrame";
import { useEffect, useRef, useState } from "react";

/**
 * Renders a theme inside a sandboxed iframe so community layouts can never
 * touch the app itself. The page is laid out at 1000px wide and scaled down to
 * fill the box exactly, then cropped so the member's identity block — name,
 * picture and music — is in view (see lib/previewFrame.ts).
 */
export function ThemeFrame({
  settings,
  css,
  data,
  height = 260,
  frameHeight = 700,
  className,
  interactive = false,
}: {
  settings: ThemeSettings;
  css: string;
  data?: SampleData;
  height?: number;
  frameHeight?: number;
  className?: string;
  /**
   * Lets the preview be used directly — pressing play on the sample song.
   * Off by default so a preview wrapped in a link still opens that link.
   */
  interactive?: boolean;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const theme = settings ?? defaultSettings();
  const bannerHeight = theme.banner?.height ?? 120;
  const pictureSize = theme.profilePic?.size ?? 170;
  const playerVisible = theme.musicPlayer?.skin !== "hidden";

  const [boxWidth, setBoxWidth] = useState(320);

  useEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    const update = () => setBoxWidth(element.clientWidth || 320);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const metrics = previewFrameMetrics({
    boxWidth,
    boxHeight: height,
    bannerHeight,
    pictureSize,
    playerVisible,
    pageHeight: frameHeight,
  });

  const html = sampleProfileHtml(theme, css, data);

  return (
    <div
      ref={wrapper}
      className={className}
      style={{
        height,
        // A preview is a window, not a layout participant: it takes exactly the
        // width it is given and can never widen its card. Without this the
        // iframe's 1000px page measured as the box's content and a community
        // layout's banner was painted at full size, off the side of the page.
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        overflow: "hidden",
        // clip paint and layout to this box, so nothing inside can escape it
        contain: "layout paint",
        // the frame around a profile preview is site chrome, so it follows the
        // viewer's theme; the page inside the iframe never does
        border: "1px solid var(--site-border, #6699cc)",
        background: "var(--site-surface-alt, #e5e5e5)",
        position: "relative",
      }}
    >
      <iframe
        title="Theme preview"
        sandbox=""
        srcDoc={html}
        style={{
          // absolutely positioned so the 1000px page contributes no width to the
          // surrounding grid/flex layout — the box does the sizing, not the page
          position: "absolute",
          top: 0,
          left: 0,
          width: PREVIEW_PAGE_WIDTH,
          height: metrics.pageHeight,
          maxWidth: "none",
          border: "none",
          // translate in screen pixels, then scale: the crop keeps the picture
          // and the player inside the box
          transform: `translateY(${-metrics.offset * metrics.scale}px) scale(${metrics.scale})`,
          transformOrigin: "top left",
          pointerEvents: interactive ? "auto" : "none",
        }}
      />
    </div>
  );
}
