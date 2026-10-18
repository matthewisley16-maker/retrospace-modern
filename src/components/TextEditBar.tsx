import { Btn } from "@/components/retro";
import { textLabel, textMeta, type TextTarget } from "@/lib/editableText";
import type { ReactNode } from "react";

/**
 * The small bar that appears above a preview once a member clicks a piece of
 * text. Both the full visual editor (/editor) and the theme section on /themes
 * use it, so clicking text behaves the same wherever a member is looking.
 *
 * Layout text (banner words, custom HTML) is saved with the theme, profile text
 * with the profile — the caller owns that difference, the bar only edits a
 * string and reports what happened.
 */
export type TextEditDraft = {
  target: TextTarget;
  value: string;
  saving: boolean;
  error: string | null;
};

export function TextEditBar({
  draft,
  note = "the preview updates as you type · saved to your profile, so visitors see it too",
  onCancel,
  onChange,
  onSave,
  actions,
}: {
  draft: TextEditDraft;
  note?: string;
  onCancel: () => void;
  onChange: (value: string) => void;
  onSave: () => void;
  /** extra buttons for the footer, e.g. a link to the full styling panel */
  actions?: ReactNode;
}) {
  const meta = textMeta(draft.target);

  function keyDown(event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
      return;
    }
    if (event.key === "Enter" && (!meta.multiline || event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      onSave();
    }
  }

  return (
    <div
      className="editor-textedit"
      role="dialog"
      aria-label={`Edit ${textLabel(draft.target)}`}
    >
      <div className="editor-textedit-head">
        <b>{textLabel(draft.target)}</b>
        <span className="retro-meta">
          {draft.value.length}/{meta.max}
          {meta.multiline ? " · shift+enter for a new line" : ""}
        </span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 3 }}>
          <Btn small onClick={onCancel} disabled={draft.saving}>
            cancel
          </Btn>
          <Btn small variant="primary" onClick={onSave} disabled={draft.saving}>
            {draft.saving ? "saving…" : "save"}
          </Btn>
        </span>
      </div>
      {meta.multiline ? (
        <textarea
          className="editor-textedit-input"
          value={draft.value}
          maxLength={meta.max}
          rows={4}
          autoFocus
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={keyDown}
        />
      ) : (
        <input
          className="editor-textedit-input"
          value={draft.value}
          maxLength={meta.max}
          autoFocus
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={keyDown}
        />
      )}
      <div className="editor-textedit-foot">
        <span className="retro-meta">{note}</span>
        {actions}
      </div>
      {draft.error ? (
        <div className="editor-textedit-error">{draft.error}</div>
      ) : null}
    </div>
  );
}
