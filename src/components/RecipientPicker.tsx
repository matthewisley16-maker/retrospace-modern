import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Avatar } from "@/components/retro";
import { useQuery } from "convex/react";
import {
  Component,
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

/** A real friend, as returned by `messages.searchRecipients`. */
export type Recipient = {
  _id: Id<"profiles">;
  handle: string;
  displayName: string;
  avatarUrl?: string;
};

const RESULT_LIMIT = 12;

type PickerProps = {
  value: Recipient | null;
  onChange: (next: Recipient | null) => void;
  draft: string;
  onDraftChange: (next: string) => void;
  inputId?: string;
};

function RecipientChip({
  value,
  onRemove,
}: {
  value: Recipient;
  onRemove: () => void;
}) {
  return (
    <div className="recipient-chip">
      <Avatar name={value.displayName} url={value.avatarUrl} size={22} />
      <span className="recipient-chip-name">{value.displayName}</span>
      <span className="recipient-chip-handle">@{value.handle}</span>
      <button
        type="button"
        className="recipient-chip-remove"
        aria-label={`Remove ${value.displayName}`}
        title="Remove recipient"
        onClick={onRemove}
      >
        ×
      </button>
    </div>
  );
}

/**
 * Recipient field for the mail composer.
 *
 * Typing filters the signed-in member's real friends (server-side, so blocked,
 * deleted and non-friend accounts never appear). A picked friend becomes a
 * removable chip; the composer sends their profile id rather than re-looking
 * the account up by the text in the field.
 *
 * A failed friend query stays inside this field instead of taking the whole
 * composer down: the member can still type a username and send.
 */
export function RecipientPicker(props: PickerProps) {
  return (
    <RecipientBoundary {...props}>
      <RecipientField {...props} />
    </RecipientBoundary>
  );
}

class RecipientBoundary extends Component<
  PickerProps & { children: ReactNode },
  { failed: boolean; attempt: number }
> {
  state = { failed: false, attempt: 0 };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  retry = () => this.setState((state) => ({ failed: false, attempt: state.attempt + 1 }));

  render() {
    const { value, onChange, draft, onDraftChange, inputId, children } = this.props;
    if (!this.state.failed) {
      return <Fragment key={this.state.attempt}>{children}</Fragment>;
    }
    return (
      <div className="recipient-picker">
        {value ? (
          <RecipientChip value={value} onRemove={() => onChange(null)} />
        ) : (
          <input
            id={inputId ?? "message-to"}
            className="retro-input recipient-input"
            type="text"
            aria-label="Recipient username"
            autoComplete="off"
            spellCheck={false}
            placeholder="Type a username"
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
          />
        )}
        <div className="recipient-menu">
          <div className="recipient-note">
            Friend suggestions aren't available right now. You can still type a
            username and send.
          </div>
          <div className="recipient-note">
            <button type="button" className="retro-linkish" onClick={this.retry}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }
}

function RecipientField({
  value,
  onChange,
  draft,
  onDraftChange,
  inputId = "message-to",
}: PickerProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hadValue = useRef(false);
  const listId = useId();

  // Suggestions are fetched only while the field is in use, so opening Mail
  // does not run a search for a composer nobody opened.
  const results = useQuery(
    api.messages.searchRecipients,
    open ? { query: draft, limit: RESULT_LIMIT } : "skip",
  );

  const matches = results ?? [];
  const activeIndex = matches.length === 0 ? 0 : Math.min(active, matches.length - 1);
  const loading = open && results === undefined;

  // Clicking anywhere else closes the menu.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open]);

  // Removing the chip brings the text field back, focused and open.
  useEffect(() => {
    if (hadValue.current && !value) inputRef.current?.focus();
    hadValue.current = Boolean(value);
  }, [value]);

  function select(friend: Recipient) {
    onChange(friend);
    onDraftChange(friend.handle);
    setOpen(false);
    setActive(0);
  }

  function remove() {
    onChange(null);
    onDraftChange("");
    setOpen(true);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (matches.length === 0) return;
      setActive((index) => (index + 1) % matches.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (matches.length === 0) return;
      setActive((index) => (index - 1 + matches.length) % matches.length);
      return;
    }
    if (event.key === "Enter") {
      // Only swallow Enter when a suggestion is highlighted; otherwise the
      // form submits with whatever username was typed.
      if (open && matches.length > 0) {
        event.preventDefault();
        select(matches[activeIndex]);
      }
      return;
    }
    if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        setOpen(false);
      }
      return;
    }
    if (event.key === "Tab") setOpen(false);
  }

  return (
    <div className="recipient-picker" ref={wrapRef}>
      {value ? (
        <RecipientChip value={value} onRemove={remove} />
      ) : (
        <input
          id={inputId}
          ref={inputRef}
          className="retro-input recipient-input"
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            open && matches.length > 0 ? `${listId}-option-${activeIndex}` : undefined
          }
          autoComplete="off"
          spellCheck={false}
          placeholder="Start typing a friend's name"
          value={draft}
          onChange={(event) => {
            onDraftChange(event.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => {
            setOpen(true);
            setActive(0);
          }}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
      )}

      {open && !value ? (
        <div className="recipient-menu">
          {loading ? (
            <div className="recipient-note recipient-loading" role="status">
              <span className="recipient-dot" aria-hidden />
              Searching your friends…
            </div>
          ) : matches.length === 0 ? (
            <div className="recipient-note">
              No matching friends found.
            </div>
          ) : (
            <div
              className="recipient-list"
              id={listId}
              role="listbox"
              aria-label="Matching friends"
            >
              {matches.map((friend, index) => (
                <button
                  key={friend._id}
                  type="button"
                  tabIndex={-1}
                  id={`${listId}-option-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className="recipient-option"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => select(friend)}
                >
                  <Avatar name={friend.displayName} url={friend.avatarUrl} size={26} />
                  <span className="recipient-option-text">
                    <span className="recipient-option-name">{friend.displayName}</span>
                    <span className="recipient-option-handle">@{friend.handle}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
