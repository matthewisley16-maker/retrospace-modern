import {
  MAX_PROFILE_FRAME_HEIGHT,
  PROFILE_FRAME_ERROR,
  PROFILE_FRAME_HEIGHT,
  PROFILE_FRAME_READY,
  profileSandboxDocument,
} from "@/lib/profileSandbox";
import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Renders a profile's custom HTML/CSS/JavaScript in an isolated frame.
 *
 * The frame has no same-origin access to this app, so a profile script cannot
 * read the member's session, another profile or this page's DOM. It grows to
 * the height its own content reports, which keeps the surrounding profile
 * layout stable while a script changes the design.
 */
export function ProfileSandbox({
  html,
  css,
  js,
  title,
  minHeight = 120,
  className,
}: {
  html: string;
  css: string;
  js?: string;
  title?: string;
  minHeight?: number;
  className?: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const document = useMemo(
    () => profileSandboxDocument({ html, css, js, title }),
    [html, css, js, title],
  );
  // Height and errors belong to one document: when the code changes the frame
  // reloads, so the previous document's measurements must not linger. Keeping
  // them keyed by the document avoids a reset effect and the extra render it
  // would cause.
  const [frameState, setFrameState] = useState<{
    document: string;
    height: number;
    error: string | null;
  }>({ document, height: minHeight, error: null });
  const height = frameState.document === document ? frameState.height : minHeight;
  const error = frameState.document === document ? frameState.error : null;

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (!frame.current || event.source !== frame.current.contentWindow) return;
      const data = event.data as
        | { type?: string; height?: number; message?: string }
        | null
        | undefined;
      if (!data || typeof data !== "object") return;
      if (data.type === PROFILE_FRAME_HEIGHT && typeof data.height === "number") {
        const next = Math.round(data.height);
        if (Number.isFinite(next)) {
          const bounded = Math.max(minHeight, Math.min(MAX_PROFILE_FRAME_HEIGHT, next));
          setFrameState((current) =>
            current.document === document && current.height === bounded
              ? current
              : {
                  document,
                  height: bounded,
                  error: current.document === document ? current.error : null,
                },
          );
        }
        return;
      }
      if (data.type === PROFILE_FRAME_ERROR) {
        setFrameState((current) => ({
          document,
          height: current.document === document ? current.height : minHeight,
          error: String(
            data.message ?? "The profile script stopped with an error.",
          ).slice(0, 300),
        }));
        return;
      }
      if (data.type === PROFILE_FRAME_READY) {
        setFrameState((current) =>
          current.document === document && current.error
            ? { ...current, error: null }
            : current,
        );
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [document, minHeight]);

  return (
    <div className={`profile-sandbox${className ? ` ${className}` : ""}`}>
      <iframe
        ref={frame}
        title={title ?? "Profile"}
        // No `allow-same-origin`: the document is a unique origin, so it cannot
        // touch this application. Popups are allowed only so links in the
        // design work; they open a normal tab with no handle back into the app.
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
        srcDoc={document}
        loading="lazy"
        referrerPolicy="no-referrer"
        style={{ height }}
      />
      {error ? (
        <p className="profile-sandbox-error" role="status">
          A script in this profile stopped: {error} Your other profile sections
          are unaffected.
        </p>
      ) : null}
    </div>
  );
}
