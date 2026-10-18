import { useState } from "react";

/**
 * A range slider with an editable number box: drag it, or click the number and
 * type an exact value. Out-of-range input is clamped to min/max on commit.
 */
export function ValueSlider({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = "px",
  onChange,
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
  hint?: string;
}) {
  // while typing we keep the raw text; null means "show the real value"
  const [typed, setTyped] = useState<string | null>(null);
  const shown = typed ?? String(value);

  function commit(raw: string) {
    setTyped(null);
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(max, Math.max(min, parsed));
    onChange(Number((Math.round(clamped / step) * step).toFixed(3)));
  }

  return (
    <div style={{ marginBottom: 4 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 4,
          fontSize: 10,
        }}
      >
        <span title={hint}>
          {label}
          {hint ? <span className="retro-meta"> — {hint}</span> : null}
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <input
            type="number"
            className="retro-number"
            value={shown}
            min={min}
            max={max}
            step={step}
            aria-label={`${label} value`}
            onChange={(event) => {
              setTyped(event.target.value);
              const parsed = Number(event.target.value);
              if (event.target.value !== "" && Number.isFinite(parsed)) {
                onChange(Math.min(max, Math.max(min, parsed)));
              }
            }}
            onBlur={(event) => commit(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
              if (event.key === "Escape") setTyped(null);
            }}
          />
          <span>{suffix}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(event) => {
          setTyped(null);
          onChange(Number(event.target.value));
        }}
        style={{ width: "100%" }}
      />
    </div>
  );
}
