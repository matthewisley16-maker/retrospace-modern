import { sampleProfileHtml, type SampleData } from "@/lib/sampleProfile";
import { defaultSettings, type ThemeSettings } from "@/convex/lib/themeCore";
import { useEffect, useRef, useState } from "react";

/**
 * Renders a theme inside a sandboxed iframe so community layouts can never
 * touch the app itself. Width is fixed at 1000px and scaled down to fit.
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
  const [scale, setScale] = useState(0.4);

  useEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    const update = () => {
      const width = element.clientWidth || 320;
      setScale(Math.max(0.12, Math.min(1, width / 1000)));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const html = sampleProfileHtml(settings ?? defaultSettings(), css, data);

  return (
    <div
      ref={wrapper}
      className={className}
      style={{
        height,
        overflow: "hidden",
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
          width: 1000,
          height: frameHeight,
          border: "none",
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          pointerEvents: interactive ? "auto" : "none",
        }}
      />
    </div>
  );
}
