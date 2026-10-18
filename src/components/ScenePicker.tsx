import { SCENE_CHOICES, sceneLabel } from "@/lib/format";
import { sceneOf } from "@/lib/scene";
import { useEffect, useId, useRef, useState } from "react";

/**
 * The scene chooser.
 *
 * A native <select> opens a browser popup that flips upward and can run off the
 * top of the screen when it has many options. This renders the options in the
 * page flow instead, directly under the trigger, so the list always opens
 * downward and stays scrollable inside the page.
 */
export function ScenePicker({
  value,
  onChange,
  allLabel,
}: {
  value: string;
  onChange: (key: string) => void;
  /** shows an "everyone" style option at the top and treats "all" as a value */
  allLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isAll = value === "all" || !value;
  const currentLabel = isAll ? (allLabel ?? "pick a scene") : sceneLabel(value);

  return (
    <div className="scene-picker" ref={wrap}>
      <button
        type="button"
        className="scene-picker-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span className="scene-picker-glyph" aria-hidden="true">
          {isAll ? "✳" : sceneOf(value).glyph}
        </span>
        <span className="scene-picker-value">{currentLabel}</span>
        <span className="scene-picker-caret" aria-hidden="true">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open ? (
        <div className="scene-picker-panel" id={panelId} role="listbox" aria-label="Scene">
          {allLabel ? (
            <button
              type="button"
              role="option"
              aria-selected={value === "all"}
              className="scene-picker-option"
              onClick={() => {
                onChange("all");
                setOpen(false);
              }}
            >
              <span aria-hidden="true">✳</span> {allLabel}
            </button>
          ) : null}
          {SCENE_CHOICES.map((choice) => {
            const scene = sceneOf(choice);
            return (
              <button
                key={choice}
                type="button"
                role="option"
                aria-selected={choice === value}
                className="scene-picker-option"
                title={scene.blurb}
                onClick={() => {
                  onChange(choice);
                  setOpen(false);
                }}
              >
                <span aria-hidden="true">{scene.glyph}</span> {sceneLabel(choice)}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
