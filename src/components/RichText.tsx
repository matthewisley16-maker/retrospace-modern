import { hasHtmlMarkup, sanitizeProfileText } from "@/convex/lib/themeCore";

/**
 * Member-written profile prose.
 *
 * One renderer for the published page, the editor preview and the theme studio,
 * so the same text always looks the same. Plain text keeps the line breaks the
 * member typed; text containing the supported HTML (headings, paragraphs,
 * lists, links, pictures) is scrubbed and then painted as real markup — the
 * ".ms-rich-text" class is where the profile stylesheet dresses it.
 *
 * Nothing here can run script: the markup goes through the server's allowlist
 * sanitizer, which strips scripts, frames, event handlers and javascript: URLs.
 */

export function MultiLine({ text }: { text?: string }) {
  if (!text) return <span className="ms-muted">Not filled in yet.</span>;
  return (
    <>
      {text.split("\n").map((line, index) => (
        <span key={index}>
          {line || "\u00a0"}
          <br />
        </span>
      ))}
    </>
  );
}

export function RichText({
  text,
  empty = "Not filled in yet.",
}: {
  text?: string;
  empty?: string;
}) {
  if (!text || !text.trim()) return <span className="ms-muted">{empty}</span>;
  if (!hasHtmlMarkup(text)) return <MultiLine text={text} />;
  return (
    <div
      className="ms-rich-text"
      // sanitized above: allowlisted tags and attributes only, no script
      dangerouslySetInnerHTML={{ __html: sanitizeProfileText(text) }}
    />
  );
}
