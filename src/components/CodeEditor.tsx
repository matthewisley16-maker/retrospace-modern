import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import type { CodeIssue } from "@/convex/lib/profileCode";

export type CodeEditorHandle = {
  focus: () => void;
  insert: (text: string) => void;
  selectLine: (line: number) => void;
  getValue: () => string;
};

export type CodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
  language: "html" | "css" | "js";
  label: string;
  placeholder?: string;
  rows?: number;
  issues?: CodeIssue[];
  /** shown to the right of the toolbar (line/character count, for example) */
  meta?: string;
};

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

function tokenizeCss(code: string): string {
  const pattern =
    /(\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(@[a-zA-Z-]+)|(#[0-9a-fA-F]{3,8}\b)|(-?(?:\d*\.)?\d+(?:px|em|rem|%|vh|vw|vmin|vmax|s|ms|deg|fr|ch|ex|cm|mm|in|pt|pc|dpi|dppx|turn|rad)?\b)|([.#][\w-]+)|([\w-]+)(?=\s*:)|([{}:;])/g;
  let out = "";
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    const index = match.index ?? 0;
    out += escapeHtml(code.slice(last, index));
    last = index + match[0].length;
    let className = "code-token-plain";
    if (match[1]) className = "code-token-comment";
    else if (match[2]) className = "code-token-string";
    else if (match[3]) className = "code-token-at";
    else if (match[4]) className = "code-token-color";
    else if (match[5]) className = "code-token-number";
    else if (match[6]) className = "code-token-selector";
    else if (match[7]) className = "code-token-property";
    else if (match[8]) className = "code-token-punct";
    out += `<span class="${className}">${escapeHtml(match[0])}</span>`;
  }
  out += escapeHtml(code.slice(last));
  return out;
}

function tokenizeAttributes(raw: string): string {
  const pattern =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'>]+)?/g;
  let out = "";
  let last = 0;
  for (const match of raw.matchAll(pattern)) {
    const index = match.index ?? 0;
    out += escapeHtml(raw.slice(last, index));
    last = index + match[0].length;
    out += `<span class="code-token-attr">${escapeHtml(match[1])}</span>`;
    out += escapeHtml(match[2] ?? "");
    if (match[3]) {
      out += `<span class="code-token-string">${escapeHtml(match[3])}</span>`;
    }
  }
  out += escapeHtml(raw.slice(last));
  return out;
}

function tokenizeHtmlOnly(code: string): string {
  const pattern = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][a-zA-Z0-9:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)(>)/g;
  let out = "";
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    const index = match.index ?? 0;
    out += escapeHtml(code.slice(last, index));
    last = index + match[0].length;
    if (match[1]) {
      out += `<span class="code-token-comment">${escapeHtml(match[1])}</span>`;
      continue;
    }
    out += `<span class="code-token-punct">${escapeHtml(match[2])}</span>`;
    out += `<span class="code-token-tag">${escapeHtml(match[3])}</span>`;
    out += tokenizeAttributes(match[4] ?? "");
    out += `<span class="code-token-punct">${escapeHtml(match[5])}</span>`;
  }
  out += escapeHtml(code.slice(last));
  return out;
}

const JS_KEYWORDS =
  "async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|false|finally|for|from|function|if|import|in|instanceof|let|new|null|of|return|static|super|switch|this|throw|true|try|typeof|undefined|var|void|while|yield|document|window|navigator|setTimeout|setInterval|requestAnimationFrame|querySelector|querySelectorAll|addEventListener|classList|dataset|innerHTML|textContent";

/** JavaScript: comments, strings, template literals, keywords and numbers. */
function tokenizeJs(code: string): string {
  const pattern = new RegExp(
    "(//[^\\n]*|/\\*[\\s\\S]*?\\*/)" +
      "|(\"(?:[^\"\\\\]|\\\\.)*\"|'(?:[^'\\\\]|\\\\.)*'|`(?:[^`\\\\]|\\\\.)*`)" +
      `|\\b(${JS_KEYWORDS})\\b` +
      "|(\\b\\d+(?:\\.\\d+)?\\b)" +
      "|([{}()\\[\\];,.=+\\-*/<>!&|?:])",
    "g",
  );
  let out = "";
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    const index = match.index ?? 0;
    out += escapeHtml(code.slice(last, index));
    last = index + match[0].length;
    let className = "code-token-plain";
    if (match[1]) className = "code-token-comment";
    else if (match[2]) className = "code-token-string";
    else if (match[3]) className = "code-token-keyword";
    else if (match[4]) className = "code-token-number";
    else if (match[5]) className = "code-token-punct";
    out += `<span class="${className}">${escapeHtml(match[0])}</span>`;
  }
  out += escapeHtml(code.slice(last));
  return out;
}

/** HTML plus the CSS inside its <style> blocks, each in its own colours. */
function tokenizeHtml(code: string): string {
  const blocks = /<style\b[^>]*>[\s\S]*?<\/style\s*>/gi;
  let out = "";
  let last = 0;
  for (const match of code.matchAll(blocks)) {
    const index = match.index ?? 0;
    out += tokenizeHtmlOnly(code.slice(last, index));
    const block = match[0];
    const openEnd = block.indexOf(">") + 1;
    const closeStart = block.lastIndexOf("</");
    out += tokenizeHtmlOnly(block.slice(0, openEnd));
    out += tokenizeCss(block.slice(openEnd, closeStart));
    out += tokenizeHtmlOnly(block.slice(closeStart));
    last = index + block.length;
  }
  out += tokenizeHtmlOnly(code.slice(last));
  return out;
}

/* ------------------------------------------------------------------ */
/*  Autocomplete + tidy                                               */
/* ------------------------------------------------------------------ */

const HTML_TAGS = [
  "a", "abbr", "article", "aside", "audio", "b", "blockquote", "br",
  "caption", "center", "code", "details", "div", "em", "figcaption",
  "figure", "footer", "h1", "h2", "h3", "h4", "header", "hr", "i",
  "img", "li", "main", "marquee", "nav", "ol", "p", "picture",
  "section", "small", "source", "span", "strong", "summary", "table",
  "tbody", "td", "th", "thead", "tr", "u", "ul",
];

const HTML_ATTRS = [
  "class", "id", "style", "title", "src", "srcset", "alt", "href",
  "target", "rel", "width", "height", "loading", "decoding", "data-",
  "aria-label", "controls", "loop", "preload", "open", "colspan",
  "rowspan", "bgcolor", "align", "datetime",
];

const CSS_WORDS = [
  "align-items", "align-self", "animation", "animation-delay",
  "animation-direction", "animation-duration", "animation-name",
  "background", "background-attachment", "background-color",
  "background-image", "background-position", "background-repeat",
  "background-size", "border", "border-bottom", "border-color",
  "border-radius", "border-style", "border-width", "box-shadow", "color",
  "column-gap", "content", "cursor", "display", "filter", "flex",
  "flex-direction", "flex-wrap", "font-family", "font-size", "font-style",
  "font-weight", "gap", "grid-template-columns", "grid-template-rows",
  "height", "inset", "left", "letter-spacing", "line-height", "margin",
  "mask-image", "max-height", "max-width", "min-height", "min-width",
  "mix-blend-mode", "object-fit", "opacity", "overflow", "padding",
  "position", "right", "text-align", "text-shadow", "text-transform",
  "top", "transform", "transition", "visibility", "width", "z-index",
];

const CSS_VALUES = [
  "absolute", "auto", "block", "center", "contain", "cover", "flex",
  "fixed", "grid", "hidden", "inherit", "inline-block", "none",
  "no-repeat", "relative", "repeat", "solid", "sticky", "transparent",
  "var(--", "calc(", "clamp(", "repeat(", "minmax(", "linear-gradient(",
  "radial-gradient(", "url(\"", "1fr", "100%",
];

const JS_WORDS = [
  "addEventListener", "appendChild", "classList", "createElement", "dataset",
  "document", "forEach", "getAttribute", "getElementById", "innerHTML",
  "insertAdjacentHTML", "querySelector", "querySelectorAll", "setAttribute",
  "setTimeout", "style", "textContent", "toggle", "window",
];

function completePool(language: "html" | "css" | "js", before: string): string[] {
  if (language === "js") return JS_WORDS;
  if (language === "html") {
    const lastOpen = before.lastIndexOf("<");
    const lastClose = before.lastIndexOf(">");
    return lastOpen > lastClose ? HTML_TAGS : HTML_ATTRS;
  }
  const lastSemicolon = Math.max(before.lastIndexOf(";"), before.lastIndexOf("{"));
  const colon = before.lastIndexOf(":");
  return colon > lastSemicolon ? CSS_VALUES : CSS_WORDS;
}

function tidyCss(code: string): string {
  let depth = 0;
  return code
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      if (trimmed.startsWith("}")) depth = Math.max(0, depth - 1);
      const out = `${"  ".repeat(depth)}${trimmed}`;
      const opens = (trimmed.match(/{/g) ?? []).length;
      const closes = (trimmed.match(/}/g) ?? []).length;
      depth = Math.max(0, depth + opens - closes);
      return out;
    })
    .join("\n");
}

function tidyJs(code: string): string {
  let depth = 0;
  let inBlockComment = false;
  return code
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      if (inBlockComment) {
        if (trimmed.includes("*/")) inBlockComment = false;
        return `${"  ".repeat(depth)}${trimmed}`;
      }
      if (trimmed.startsWith("/*")) {
        if (!trimmed.includes("*/") && !trimmed.includes("//")) inBlockComment = true;
        return `${"  ".repeat(depth)}${trimmed}`;
      }
      if (/^[})]/.test(trimmed)) depth = Math.max(0, depth - 1);
      const out = `${"  ".repeat(depth)}${trimmed}`;
      const opens = (trimmed.match(/{/g) ?? []).length;
      const closes = (trimmed.match(/}/g) ?? []).length;
      depth = Math.max(0, depth + opens - closes);
      return out;
    })
    .join("\n");
}

function tidyHtml(code: string): string {
  let depth = 0;
  return code
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      const startsClosing = /^<\//.test(trimmed);
      if (startsClosing) depth = Math.max(0, depth - 1);
      const out = `${"  ".repeat(depth)}${trimmed}`;
      const opens = (trimmed.match(/<(?![!/])[^>]*>/g) ?? []).length;
      const closes = (trimmed.match(/<\//g) ?? []).length;
      const selfClosing =
        /\/>$/.test(trimmed) ||
        /^<(br|hr|img|source|wbr|col)\b/i.test(trimmed);
      depth = Math.max(
        0,
        depth + opens - closes - (selfClosing ? 1 : 0) + (startsClosing ? 1 : 0),
      );
      return out;
    })
    .join("\n");
}

function lineCount(value: string): number {
  return value.split("\n").length;
}

/**
 * A real code box: line numbers, colour, tab indentation, search/replace,
 * undo/redo and error markers. It is deliberately dependency-free (the app has
 * no editor library) and keeps the plain `<textarea>` as the source of truth,
 * so typing stays native and fast even on a long profile.
 */
export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(
  function CodeEditor(
    { value, onChange, language, label, placeholder, rows = 16, issues = [], meta },
    ref,
  ) {
    const textarea = useRef<HTMLTextAreaElement>(null);
    const overlay = useRef<HTMLPreElement>(null);
    const gutter = useRef<HTMLDivElement>(null);
    const past = useRef<string[]>([]);
    const future = useRef<string[]>([]);
    const lastPush = useRef(0);
    const [searchOpen, setSearchOpen] = useState(false);
    const [find, setFind] = useState("");
    const [replaceWith, setReplaceWith] = useState("");
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [suggestionPrefix, setSuggestionPrefix] = useState("");

    const highlighted = useMemo(
      () =>
        language === "html"
          ? tokenizeHtml(value)
          : language === "js"
            ? tokenizeJs(value)
            : tokenizeCss(value),
      [language, value],
    );
    const lines = useMemo(() => lineCount(value), [value]);
    const issueLines = useMemo(() => {
      const map = new Map<number, CodeIssue["severity"]>();
      for (const issue of issues) {
        if (issue.severity === "error" || !map.has(issue.line)) {
          map.set(issue.line, issue.severity);
        }
      }
      return map;
    }, [issues]);

    function remember(next: string) {
      if (next === value) return;
      const now = Date.now();
      if (now - lastPush.current > 600) {
        past.current.push(value);
        if (past.current.length > 120) past.current.shift();
        future.current = [];
      }
      lastPush.current = now;
      onChange(next);
    }

    function undo() {
      const previous = past.current.pop();
      if (previous === undefined) return;
      future.current.push(value);
      lastPush.current = Date.now();
      onChange(previous);
    }

    function redo() {
      const next = future.current.pop();
      if (next === undefined) return;
      past.current.push(value);
      lastPush.current = Date.now();
      onChange(next);
    }

    function updateSuggestions(next: string, caret: number) {
      const before = next.slice(0, Math.max(0, caret));
      const word = /([a-zA-Z][-a-zA-Z0-9]*)$/.exec(before)?.[1] ?? "";
      if (word.length < 2) {
        setSuggestions([]);
        setSuggestionPrefix("");
        return;
      }
      const pool = completePool(language, before);
      const matches = pool
        .filter(
          (entry) =>
            entry.toLowerCase().startsWith(word.toLowerCase()) &&
            entry.toLowerCase() !== word.toLowerCase(),
        )
        .slice(0, 8);
      setSuggestionPrefix(word);
      setSuggestions(matches);
    }

    function completeSuggestion(suggestion: string) {
      const element = textarea.current;
      if (!element) return;
      const start = element.selectionStart;
      const before = value.slice(0, start);
      const word = /([a-zA-Z][-a-zA-Z0-9]*)$/.exec(before)?.[1] ?? "";
      const from = start - word.length;
      const addition =
        language === "css" && CSS_WORDS.includes(suggestion)
          ? `${suggestion}: `
          : suggestion;
      const next = `${value.slice(0, from)}${addition}${value.slice(start)}`;
      remember(next);
      setSuggestions([]);
      requestAnimationFrame(() => setSelection(from + addition.length));
    }

    function setSelection(start: number, end = start) {
      const element = textarea.current;
      if (!element) return;
      element.focus();
      element.setSelectionRange(start, end);
    }

    function insertText(text: string) {
      const element = textarea.current;
      if (!element) {
        remember(value + text);
        return;
      }
      const start = element.selectionStart;
      const end = element.selectionEnd;
      const next = `${value.slice(0, start)}${text}${value.slice(end)}`;
      remember(next);
      requestAnimationFrame(() => setSelection(start + text.length));
    }

    useImperativeHandle(ref, () => ({
      focus: () => textarea.current?.focus(),
      insert: insertText,
      getValue: () => value,
      selectLine: (line: number) => {
        const starts = [0];
        for (let index = 0; index < value.length; index += 1) {
          if (value[index] === "\n") starts.push(index + 1);
        }
        const lineIndex = Math.min(Math.max(1, line), starts.length) - 1;
        const start = starts[lineIndex];
        const end = starts[lineIndex + 1] ? starts[lineIndex + 1] - 1 : value.length;
        setSelection(start, end);
        const element = textarea.current;
        if (element) {
          const lineHeight = 17;
          const target = Math.max(0, lineIndex - 2) * lineHeight;
          element.scrollTop = target;
          if (overlay.current) overlay.current.scrollTop = element.scrollTop;
          if (gutter.current) gutter.current.scrollTop = element.scrollTop;
        }
      },
    }));

    useEffect(() => {
      if (!searchOpen) return;
      const onKey = (event: KeyboardEvent) => {
        if (event.key === "Escape") setSearchOpen(false);
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [searchOpen]);

    function syncScroll() {
      const element = textarea.current;
      if (!element) return;
      if (overlay.current) {
        overlay.current.scrollTop = element.scrollTop;
        overlay.current.scrollLeft = element.scrollLeft;
      }
      if (gutter.current) gutter.current.scrollTop = element.scrollTop;
    }

    function findNext(backwards = false) {
      if (!find) return;
      const element = textarea.current;
      if (!element) return;
      const haystack = value.toLowerCase();
      const needle = find.toLowerCase();
      let index: number;
      if (backwards) {
        index = haystack.lastIndexOf(needle, Math.max(0, element.selectionStart - 1));
        if (index < 0) index = haystack.lastIndexOf(needle);
      } else {
        index = haystack.indexOf(needle, element.selectionEnd);
        if (index < 0) index = haystack.indexOf(needle);
      }
      if (index < 0) return;
      setSelection(index, index + find.length);
      const line = value.slice(0, index).split("\n").length;
      const target = Math.max(0, line - 3) * 17;
      element.scrollTop = target;
      syncScroll();
    }

    function replaceCurrent() {
      if (!find) return;
      const element = textarea.current;
      if (!element) return;
      const selected = value.slice(element.selectionStart, element.selectionEnd);
      if (selected.toLowerCase() === find.toLowerCase()) {
        const next =
          value.slice(0, element.selectionStart) +
          replaceWith +
          value.slice(element.selectionEnd);
        remember(next);
        requestAnimationFrame(() => findNext());
      } else {
        findNext();
      }
    }

    function replaceAll() {
      if (!find) return;
      const pieces = value.split(find);
      if (pieces.length === 1) return;
      remember(pieces.join(replaceWith));
    }

    function handleKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
      const element = event.currentTarget;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        event.preventDefault();
        setSearchOpen(true);
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z" && !event.shiftKey) {
        // native undo groups typing better than the button history; let the
        // browser handle it and keep our snapshots in step afterwards
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const start = element.selectionStart;
        const end = element.selectionEnd;
        if (start !== end && value.slice(start, end).includes("\n")) {
          const lineStart = value.lastIndexOf("\n", start - 1) + 1;
          const block = value.slice(lineStart, end);
          const shifted = event.shiftKey
            ? block.replace(/^ {1,2}/gm, "")
            : block.replace(/^/gm, "  ");
          remember(value.slice(0, lineStart) + shifted + value.slice(end));
          requestAnimationFrame(() =>
            setSelection(lineStart, lineStart + shifted.length),
          );
        } else if (event.shiftKey) {
          if (value.slice(start - 2, start) === "  ") {
            remember(value.slice(0, start - 2) + value.slice(end));
            requestAnimationFrame(() => setSelection(start - 2));
          }
        } else {
          insertText("  ");
        }
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const start = element.selectionStart;
        const end = element.selectionEnd;
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        const indent = /^ */.exec(value.slice(lineStart))?.[0] ?? "";
        const before = value.slice(0, start).trimEnd();
        const opensBlock = /[>{[(]$/.test(before) && !before.endsWith("/>");
        const after = value.slice(end);
        const closesNext = /^ *[}\])]/.test(after);
        const nextIndent = opensBlock ? `${indent}  ` : indent;
        const addition = closesNext ? `\n${nextIndent}\n${indent}` : `\n${nextIndent}`;
        remember(value.slice(0, start) + addition + after);
        const caret = start + 1 + nextIndent.length;
        requestAnimationFrame(() => setSelection(caret));
      }
    }

    const lineHeight = 17;
    const editStyle: CSSProperties = {
      fontFamily: "'Lucida Console', Monaco, 'Courier New', monospace",
      fontSize: 11.5,
      lineHeight: `${lineHeight}px`,
      tabSize: 2,
    };

    const matches = useMemo(() => {
      if (!find) return 0;
      let count = 0;
      let index = 0;
      const haystack = value.toLowerCase();
      const needle = find.toLowerCase();
      while (count < 999) {
        index = haystack.indexOf(needle, index);
        if (index < 0) break;
        count += 1;
        index += Math.max(1, needle.length);
      }
      return count;
    }, [find, value]);

    return (
      <div className="code-editor">
        <div className="code-editor-toolbar">
          <span className="code-editor-label">{label}</span>
          <span className="code-editor-meta">
            {lines} lines{meta ? ` · ${meta}` : ""}
          </span>
          <span className="code-editor-tools">
            <button
              type="button"
              className="code-tool"
              onClick={undo}
              disabled={past.current.length === 0}
              title="Undo (Ctrl+Z)"
            >
              ↩
            </button>
            <button
              type="button"
              className="code-tool"
              onClick={redo}
              disabled={future.current.length === 0}
              title="Redo (Ctrl+Shift+Z)"
            >
              ↪
            </button>
            <button
              type="button"
              className={`code-tool${searchOpen ? " is-active" : ""}`}
              onClick={() => setSearchOpen((open) => !open)}
              title="Find and replace (Ctrl+F)"
            >
              find
            </button>
            <button
              type="button"
              className="code-tool"
              onClick={() =>
                remember(
                  language === "html"
                    ? tidyHtml(value)
                    : language === "js"
                      ? tidyJs(value)
                      : tidyCss(value),
                )
              }
              title="Tidy the indentation"
            >
              tidy
            </button>
          </span>
        </div>

        {suggestions.length ? (
          <div className="code-suggestions" role="listbox" aria-label="Suggestions">
            <span className="code-suggestion-prefix">{suggestionPrefix}</span>
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                role="option"
                className="code-suggestion"
                onMouseDown={(event) => {
                  event.preventDefault();
                  completeSuggestion(suggestion);
                }}
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}

        {searchOpen ? (
          <div className="code-editor-find">
            <input
              value={find}
              onChange={(event) => setFind(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  findNext(event.shiftKey);
                }
              }}
              placeholder="find"
              aria-label="Find text"
            />
            <input
              value={replaceWith}
              onChange={(event) => setReplaceWith(event.target.value)}
              placeholder="replace with"
              aria-label="Replace with"
            />
            <span className="code-editor-matches">{matches} found</span>
            <button type="button" className="code-tool" onClick={() => findNext(true)}>
              prev
            </button>
            <button type="button" className="code-tool" onClick={() => findNext()}>
              next
            </button>
            <button type="button" className="code-tool" onClick={replaceCurrent}>
              replace
            </button>
            <button type="button" className="code-tool" onClick={replaceAll}>
              all
            </button>
            <button type="button" className="code-tool" onClick={() => setSearchOpen(false)}>
              close
            </button>
          </div>
        ) : null}

        <div className="code-editor-frame" style={{ height: rows * lineHeight + 20 }}>
          <div className="code-editor-gutter" ref={gutter} aria-hidden="true">
            {Array.from({ length: lines }, (_, index) => {
              const line = index + 1;
              const severity = issueLines.get(line);
              return (
                <div
                  key={line}
                  className={`code-line-number${severity ? ` has-${severity}` : ""}`}
                  title={
                    severity === "error"
                      ? "This line has an error"
                      : severity === "warning"
                        ? "This line has a warning"
                        : undefined
                  }
                >
                  {line}
                </div>
              );
            })}
          </div>
          <div className="code-editor-scroll">
            <pre
              className="code-editor-overlay"
              ref={overlay}
              aria-hidden="true"
              style={editStyle}
              dangerouslySetInnerHTML={{ __html: `${highlighted}\n` }}
            />
            <textarea
              ref={textarea}
              className="code-editor-input"
              value={value}
              onChange={(event) => {
                remember(event.target.value);
                updateSuggestions(event.target.value, event.target.selectionStart);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && suggestions.length) {
                  setSuggestions([]);
                  return;
                }
                handleKeyDown(event);
              }}
              onKeyUp={(event) => {
                if (
                  ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
                ) {
                  updateSuggestions(value, event.currentTarget.selectionStart);
                }
              }}
              onBlur={() => {
                window.setTimeout(() => setSuggestions([]), 150);
              }}
              onScroll={syncScroll}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              aria-label={label}
              placeholder={placeholder}
              style={editStyle}
            />
          </div>
        </div>

        {issues.length ? (
          <ul className="code-editor-issues">
            {issues.slice(0, 12).map((issue, index) => (
              <li
                key={`${issue.line}-${index}`}
                className={`code-issue code-issue-${issue.severity}`}
              >
                <button
                  type="button"
                  className="retro-linkish"
                  onClick={() => {
                    const element = textarea.current;
                    if (!element) return;
                    const starts = [0];
                    for (let cursor = 0; cursor < value.length; cursor += 1) {
                      if (value[cursor] === "\n") starts.push(cursor + 1);
                    }
                    const start = starts[Math.min(issue.line - 1, starts.length - 1)] ?? 0;
                    setSelection(start);
                  }}
                >
                  line {issue.line}
                </button>
                {issue.severity === "error" ? "error: " : "warning: "}
                {issue.message}
              </li>
            ))}
            {issues.length > 12 ? (
              <li className="code-issue">…{issues.length - 12} more</li>
            ) : null}
          </ul>
        ) : null}
      </div>
    );
  },
);
