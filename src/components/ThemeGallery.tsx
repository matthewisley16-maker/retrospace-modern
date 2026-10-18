import { Btn, BtnLink } from "@/components/retro";
import { ThemeFrame } from "@/components/ThemeFrame";
import { ThemeThumb } from "@/components/ThemeThumb";
import {
  PRESETS,
  THEME_GROUP_LABELS,
  THEME_GROUP_OPTIONS,
  applyPresetSettings,
  buildThemeCss,
  defaultSettings,
  presetGroup,
  relatedPresets,
  searchPresets,
  suggestPresets,
  type Preset,
  type ThemeGroup,
} from "@/convex/lib/themeCore";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";

/**
 * The searchable profile theme gallery.
 *
 * One catalogue (PRESETS) is the single source of truth for search, filters,
 * suggestions, cards, previews and application. Search runs in memory on every
 * keystroke — no database round-trip — and previewing never writes anything.
 */
export function ThemeGallery({
  activePresetId,
  onApply,
  applyLabel = "Apply theme",
  applyNotice,
  afterApply,
  showEditorLink = true,
}: {
  activePresetId?: string;
  onApply: (preset: Preset) => void;
  applyLabel?: string;
  /** false when the gallery is already inside the full editor */
  showEditorLink?: boolean;
  /** What the status line says after Apply (defaults to the studio wording). */
  applyNotice?: (preset: Preset) => string;
  /** Shown after a theme is applied (the host decides what "apply" means). */
  afterApply?: (preset: Preset) => void;
}) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<ThemeGroup | "all">("all");
  const [preview, setPreview] = useState<Preset | null>(null);
  const [notice, setNotice] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const results = useMemo(() => searchPresets(query, group), [query, group]);
  const suggestions = useMemo(() => suggestPresets(query, 4), [query]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const preset of PRESETS) {
      const key = presetGroup(preset);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, []);
  // Card settings depend only on the catalogue, so they are built once instead
  // of on every keystroke.
  const cardSettings = useMemo(
    () =>
      new Map(
        PRESETS.map((preset) => [
          preset.id,
          applyPresetSettings(defaultSettings(), preset),
        ]),
      ),
    [],
  );
  const filtered = query.trim().length > 0 || group !== "all";

  const previewSettings = useMemo(() => {
    if (!preview) return null;
    const settings = applyPresetSettings(defaultSettings(), preview);
    return { settings, css: buildThemeCss(settings, settings.advancedCss) };
  }, [preview]);

  useEffect(() => {
    if (!preview) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  function resetFilters() {
    setQuery("");
    setGroup("all");
    searchRef.current?.focus();
  }

  function choose(preset: Preset) {
    onApply(preset);
    setNotice(
      applyNotice?.(preset) ??
        `“${preset.name}” is on your preview — press Save theme to keep it.`,
    );
    afterApply?.(preset);
    setPreview(null);
  }

  return (
    <div className="theme-gallery">
      <div className="theme-gallery-search">
        <input
          ref={searchRef}
          className="retro-input theme-gallery-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search names, moods, colours, aesthetics…"
          aria-label="Search profile themes"
          autoComplete="off"
          spellCheck={false}
        />
        {query ? (
          <Btn
            small
            onClick={() => {
              setQuery("");
              searchRef.current?.focus();
            }}
            aria-label="Clear theme search"
          >
            Clear
          </Btn>
        ) : null}
      </div>

      {suggestions.length && query.trim() ? (
        <div className="theme-gallery-suggestions" aria-label="Theme suggestions">
          <span className="retro-meta">Suggestions:</span>
          {suggestions.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="theme-gallery-suggestion"
              onClick={() => setPreview(preset)}
            >
              {preset.name}
            </button>
          ))}
        </div>
      ) : null}

      <div className="theme-gallery-groups" role="group" aria-label="Theme categories">
        {THEME_GROUP_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`theme-gallery-chip${group === option.id ? " is-active" : ""}`}
            aria-pressed={group === option.id}
            onClick={() => setGroup(option.id)}
          >
            {option.label}
            <span>
              {option.id === "all" ? PRESETS.length : counts.get(option.id) ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="theme-gallery-status">
        <span className="retro-meta" aria-live="polite">
          {results.length} of {PRESETS.length} themes
          {group !== "all" ? ` · ${THEME_GROUP_LABELS[group]}` : ""}
          {query.trim() ? ` · matching “${query.trim()}”` : ""}
        </span>
        {filtered ? (
          <Btn small onClick={resetFilters}>
            Reset filters
          </Btn>
        ) : null}
      </div>

      {notice ? (
        <p className="theme-gallery-notice" role="status">
          {notice}
        </p>
      ) : null}

      {results.length === 0 ? (
        <div className="theme-gallery-empty">
          <b>No themes match that search.</b>
          <p className="retro-meta">
            Try a broader word, or one of these real themes:
          </p>
          <div className="theme-gallery-empty-actions">
            {["pink", "emo", "minimal"].map((term) => (
              <Btn key={term} small onClick={() => setQuery(term)}>
                Try “{term}”
              </Btn>
            ))}
            <Btn small variant="primary" onClick={resetFilters}>
              Back to all themes
            </Btn>
          </div>
        </div>
      ) : (
        <div className="theme-gallery-grid">
          {results.map((preset) => {
            const settings = cardSettings.get(preset.id) ?? defaultSettings();
            const active = activePresetId === preset.id;
            return (
              <article
                key={preset.id}
                className={`theme-gallery-card${active ? " is-active" : ""}`}
              >
                <button
                  type="button"
                  className="theme-gallery-thumb-button"
                  onClick={() => setPreview(preset)}
                  aria-label={`Preview ${preset.name}`}
                >
                  <ThemeThumb settings={settings} />
                  {active ? <span className="theme-gallery-active">Applied</span> : null}
                </button>
                <div className="theme-gallery-card-body">
                  <div className="theme-gallery-card-head">
                    <b>{preset.name}</b>
                    <span className="retro-meta">
                      {THEME_GROUP_LABELS[presetGroup(preset)]} · {preset.category}
                    </span>
                  </div>
                  <p className="retro-meta theme-gallery-description">
                    {preset.description}
                  </p>
                  <div className="theme-gallery-card-actions">
                    <Btn small onClick={() => setPreview(preset)}>
                      Preview
                    </Btn>
                    <Btn
                      small
                      variant="primary"
                      onClick={() => choose(preset)}
                      aria-label={`${applyLabel}: ${preset.name}`}
                    >
                      {active ? "Reapply" : applyLabel}
                    </Btn>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {preview && previewSettings ? (
        <div
          className="theme-preview-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreview(null);
          }}
        >
          <div
            className="theme-preview-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="theme-preview-title"
          >
            <div className="theme-preview-head">
              <div>
                <h3 id="theme-preview-title" style={{ margin: 0 }}>
                  {preview.name}
                </h3>
                <span className="retro-meta">
                  {THEME_GROUP_LABELS[presetGroup(preview)]} · {preview.category}
                  {activePresetId === preview.id ? " · currently applied" : ""}
                </span>
              </div>
              <button
                ref={closeRef}
                type="button"
                className="theme-preview-close"
                onClick={() => setPreview(null)}
                aria-label="Return to the theme gallery"
              >
                ✕
              </button>
            </div>

            <ThemeFrame
              settings={previewSettings.settings}
              css={previewSettings.css}
              height={430}
              frameHeight={1500}
              interactive
            />

            <p style={{ margin: "6px 0 2px" }}>{preview.description}</p>
            <div className="theme-gallery-tags">
              {[preview.category, ...preview.tags.slice(0, 5)].map((tag) => (
                <span key={tag} className="theme-gallery-tag">
                  {tag}
                </span>
              ))}
            </div>

            <div className="theme-preview-actions">
              <Btn variant="primary" onClick={() => choose(preview)}>
                {activePresetId === preview.id ? "Reapply this theme" : applyLabel}
              </Btn>
              {showEditorLink ? (
                <BtnLink to={`/editor?preset=${preview.id}`} small>
                  Customize in the editor
                </BtnLink>
              ) : null}
              <Btn small onClick={() => setPreview(null)}>
                Back to gallery
              </Btn>
            </div>

            <div className="theme-preview-related">
              <b>You might also like</b>
              <div>
                {relatedPresets(preview).map((related) => (
                  <button
                    key={related.id}
                    type="button"
                    className="theme-gallery-suggestion"
                    onClick={() => setPreview(related)}
                  >
                    {related.name}
                  </button>
                ))}
              </div>
            </div>
            <p className="retro-meta" style={{ margin: "4px 0 0" }}>
              This is a sample profile — previewing changes nothing on your
              saved page. <Link to="/themes">All layouts</Link>
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
