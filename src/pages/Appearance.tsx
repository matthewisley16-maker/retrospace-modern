import { api } from "@/convex/_generated/api";
import { Box, Btn, BtnLink, Notice } from "@/components/retro";
import { useSession } from "@/lib/session";
import { useSiteTheme } from "@/lib/siteTheme";
import { SITE_THEMES, type SiteTheme } from "@/lib/siteThemes";
import {
  THEME_FACETS,
  facetLabel,
  searchThemes,
  themePalette,
  type ThemeFacetId,
} from "@/lib/themeSearch";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation } from "convex/react";
import { useMemo, useState } from "react";

/**
 * Appearance & themes.
 *
 * Choosing a theme here changes the shared website interface only — the shell,
 * panels, buttons, forms and every other piece of chrome. Member profiles keep
 * their own saved design (see lib/siteThemes.ts for the separation).
 */
export default function Appearance() {
  const { theme: appliedId, setTheme } = useSiteTheme();
  const { isAuthenticated, siteTheme } = useSession();
  const savePreference = useMutation(api.profiles.setSiteTheme);
  const { error, ok, run } = useSubmit();

  const [facet, setFacet] = useState<ThemeFacetId>("all");
  const [term, setTerm] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);

  // Runs in the browser against the bundled catalogue: name, category,
  // description, aesthetic keywords and the colours each theme paints.
  const shown = useMemo(() => searchThemes(term, facet), [term, facet]);
  const filtering = term.trim().length > 0 || facet !== "all";

  function resetFilters() {
    setTerm("");
    setFacet("all");
  }

  const applied = SITE_THEMES.find((entry) => entry.id === appliedId) ?? SITE_THEMES[0];
  const previewed =
    SITE_THEMES.find((entry) => entry.id === previewId) ??
    SITE_THEMES.find((entry) => entry.id === applied.id) ??
    SITE_THEMES[0];

  function apply(entry: SiteTheme) {
    run(async () => {
      setTheme(entry.id);
      // signed in: remember it on the account so other devices get it too
      if (isAuthenticated) await savePreference({ themeId: entry.id });
    }, `${entry.name} applied to the website.`);
  }

  return (
    <div>
      <div className="retro-page-head">
        <div>
          <h1>Appearance &amp; themes</h1>
          <p className="retro-meta" style={{ margin: 0 }}>
            {SITE_THEMES.length} website themes · currently {applied.name}
            {isAuthenticated
              ? siteTheme
                ? " · saved to your account"
                : " · not saved yet, pick one to save it"
              : " · saved in this browser"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to="/settings" small>
            Account settings
          </BtnLink>
          <BtnLink to="/editor" small>
            My profile design
          </BtnLink>
        </div>
      </div>

      <Notice kind="info">
        These themes restyle <b>the website around your profile</b> — navigation,
        panels, buttons, forms and pages. They never touch profile pages: your
        background, banner, colours, fonts and decorations stay exactly as you
        designed them, and nobody else&apos;s page changes either.
      </Notice>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      <Box
        title="Find a theme"
        right={
          <span style={{ fontWeight: "normal", fontSize: 10 }}>
            {shown.length} of {SITE_THEMES.length} themes
          </span>
        }
      >
        <div className="theme-search" role="search">
          <label className="theme-search-label" htmlFor="theme-search">
            Search
          </label>
          <input
            id="theme-search"
            className="retro-input theme-search-input"
            type="text"
            spellCheck={false}
            value={term}
            autoComplete="off"
            placeholder="Search themes, aesthetics, colors…"
            aria-label="Search themes, aesthetics and colours"
            onChange={(event) => setTerm(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setTerm("");
            }}
          />
          {term.length > 0 ? (
            <button
              type="button"
              className="theme-search-clear"
              onClick={() => setTerm("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          ) : null}
        </div>

        <div className="theme-filter-row" role="group" aria-label="Theme categories">
          {THEME_FACETS.map((entry) => {
            const active = facet === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                className={`retro-btn theme-filter-chip${active ? " retro-btn-primary" : ""}`}
                aria-pressed={active}
                title={entry.hint}
                onClick={() => setFacet(entry.id)}
              >
                {entry.label}
              </button>
            );
          })}
        </div>

        <div className="theme-search-status" aria-live="polite">
          <span className="retro-meta">
            {filtering ? (
              <>
                {shown.length} {shown.length === 1 ? "theme matches" : "themes match"}
                {term.trim() ? <> “{term.trim()}”</> : null}
                {facet !== "all" ? <> in {facetLabel(facet)}</> : null}
              </>
            ) : (
              <>Browse all {SITE_THEMES.length} website themes, or search a mood,
              era or colour.</>
            )}
          </span>
          {filtering ? (
            <button
              type="button"
              className="retro-btn"
              onClick={resetFilters}
            >
              ✕ Clear filters
            </button>
          ) : null}
        </div>
      </Box>

      <Box title={`Preview: ${previewed.name}`}>
        <p style={{ marginTop: 0 }} className="retro-meta">
          {previewed.description}
          {previewed.id === applied.id
            ? " · this is what the site looks like right now"
            : " · not applied yet"}
        </p>
        <div className="theme-preview-panel">
          <ThemePreview theme={previewed} large />
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
          <Btn
            small
            variant="primary"
            disabled={previewed.id === applied.id}
            onClick={() => apply(previewed)}
          >
            {previewed.id === applied.id ? "Already applied" : `Apply ${previewed.name}`}
          </Btn>
          <Btn small onClick={() => setPreviewId(null)} disabled={previewId === null}>
            Back to the applied theme
          </Btn>
        </div>
      </Box>

      <Box
        title={filtering ? "Matching themes" : "All themes"}
        right={
          <span style={{ fontWeight: "normal", fontSize: 10 }}>
            {shown.length} of {SITE_THEMES.length} shown
          </span>
        }
      >
        {shown.length === 0 ? (
          <div className="theme-empty" role="status">
            <b>No themes found.</b>
            <p className="retro-meta" style={{ margin: "3px 0 6px" }}>
              Nothing matches{term.trim() ? <> “{term.trim()}”</> : null}
              {facet !== "all" ? <> in {facetLabel(facet)}</> : null}. Try a
              colour like <i>pink</i>, a mood like <i>cozy</i>, or clear the
              filters to see everything again.
            </p>
            <Btn small onClick={resetFilters}>
              Show all {SITE_THEMES.length} themes
            </Btn>
          </div>
        ) : (
          <div className="theme-gallery">
            {shown.map((entry) => {
              const isApplied = entry.id === applied.id;
              return (
                <div
                  key={entry.id}
                  className={`theme-card${isApplied ? " is-current" : ""}`}
                >
                  <div className="theme-card-preview">
                    <ThemePreview theme={entry} />
                  </div>
                  <div className="theme-card-body">
                    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                      <span className="theme-card-name">{entry.name}</span>
                      {isApplied ? (
                        <span className="theme-current-badge">applied</span>
                      ) : null}
                      <span className="retro-meta" style={{ marginLeft: "auto" }}>
                        {entry.category}
                      </span>
                    </div>
                    <p className="retro-meta" style={{ margin: 0 }}>
                      {entry.description}
                    </p>
                    <div className="theme-card-colors" aria-hidden="true">
                      {themePalette(entry)
                        .slice(0, 5)
                        .map((color) => (
                          <span key={color} className="theme-color-chip">
                            {color}
                          </span>
                        ))}
                    </div>
                    <div className="theme-card-actions">
                      <Btn
                        small
                        variant={isApplied ? undefined : "primary"}
                        disabled={isApplied}
                        aria-label={
                          isApplied
                            ? `${entry.name} is already applied`
                            : `Apply ${entry.name}`
                        }
                        onClick={() => apply(entry)}
                      >
                        Apply theme
                      </Btn>
                      <Btn
                        small
                        onClick={() => setPreviewId(entry.id)}
                        aria-pressed={previewId === entry.id}
                      >
                        Preview
                      </Btn>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Box>

      <Box title="Light and dark">
        <p style={{ marginTop: 0 }} className="retro-meta">
          The original light and dark themes are still here as Classic Light and
          Retro Dark. Your choice is saved in this browser, and on your account
          when you are signed in, so it follows you to other devices.
        </p>
      </Box>
    </div>
  );
}

/**
 * A miniature of the real interface, painted from the same tokens the live site
 * uses: shell, navigation, a panel with its title bar, buttons, an input, tags,
 * a table header and a link. No CSS, no config — just the theme's own colours.
 */
function ThemePreview({ theme, large }: { theme: SiteTheme; large?: boolean }) {
  const v = theme.vars;
  const sizes = (base: number) => (large ? base * 1.4 : base);
  const pad = sizes(5);
  const ink = { fontSize: sizes(8) };

  return (
    <div
      style={{
        // longhand on purpose: the shorthand would reset the image/size that
        // follow it, which is what the live page sets on <body>
        backgroundColor: v["--site-page-bg"],
        backgroundImage: v["--site-page-image"],
        backgroundSize: v["--site-page-size"],
        border: `1px solid ${v["--site-border"]}`,
        padding: pad,
        overflow: "hidden",
        // the theme's own body font, so a typographic theme previews as typed
        fontFamily: v["--site-font"] ?? "Verdana, Geneva, sans-serif",
      }}
    >
      {/* masthead */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: pad,
          background: v["--site-shell-bg"],
          border: `1px solid ${v["--site-border-soft"]}`,
          padding: `${sizes(4)}px ${sizes(6)}px`,
        }}
      >
        <span
          style={{
            background: v["--site-logo-bg"],
            color: v["--site-logo-text"],
            border: `1px solid ${v["--site-logo-border"]}`,
            fontWeight: "bold",
            fontSize: sizes(9),
            padding: `0 ${sizes(4)}px`,
          }}
        >
          RS
        </span>
        <span
          style={{ color: v["--site-wordmark"], fontWeight: "bold", fontSize: sizes(10) }}
        >
          RetroSpace
        </span>
        <span style={{ marginLeft: "auto", color: v["--site-shell-muted"], ...ink }}>
          Sign Up
        </span>
      </div>

      {/* navigation */}
      <div
        style={{
          display: "flex",
          background: v["--site-nav-bg"],
          marginTop: sizes(3),
          overflow: "hidden",
        }}
      >
        {["Home", "Browse", "Mail", "Music", "Themes", "Learn"].map((label, index) => (
          <span
            key={label}
            style={{
              padding: `${sizes(2)}px ${sizes(5)}px`,
              borderRight: `1px solid ${v["--site-nav-divider"]}`,
              background: index === 0 ? v["--site-nav-active-bg"] : "transparent",
              color: index === 0 ? v["--site-nav-active-text"] : v["--site-nav-text"],
              fontSize: sizes(8),
              fontWeight: "bold",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </span>
        ))}
      </div>

      {/* panels */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: large ? "1.5fr 1fr" : "1.3fr 1fr",
          gap: pad,
          marginTop: pad,
        }}
      >
        <div
          style={{
            background: v["--site-surface"],
            border: `1px solid ${v["--site-border"]}`,
            borderRadius: v["--site-radius"],
            boxShadow: v["--site-shadow"],
          }}
        >
          <div
            style={{
              background: v["--site-title-bg"],
              backgroundImage: v["--site-title-image"],
              color: v["--site-title-text"],
              fontWeight: "bold",
              fontSize: sizes(8),
              padding: `1px ${sizes(5)}px`,
            }}
          >
            Latest bulletins
          </div>
          <div
            style={{
              padding: pad,
              display: "flex",
              flexDirection: "column",
              gap: sizes(3),
            }}
          >
            <div style={{ color: v["--site-text"], fontSize: sizes(8) }}>
              Hello, member
            </div>
            <div style={{ color: v["--site-link"], fontSize: sizes(8) }}>
              a link on the page
            </div>
            <div style={{ color: v["--site-muted"], fontSize: sizes(7) }}>
              posted 3 minutes ago
            </div>
            <div style={{ display: "flex", gap: sizes(3), marginTop: sizes(2) }}>
              <span
                style={{
                  background: v["--site-primary-bg"],
                  color: v["--site-primary-text"],
                  border: `1px solid ${v["--site-primary-border"]}`,
                  fontSize: sizes(8),
                  padding: `1px ${sizes(5)}px`,
                }}
              >
                Post
              </span>
              <span
                style={{
                  background: v["--site-btn-bg"],
                  color: v["--site-btn-text"],
                  border: `1px solid ${v["--site-btn-border"]}`,
                  fontSize: sizes(8),
                  padding: `1px ${sizes(5)}px`,
                }}
              >
                Cancel
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: sizes(4) }}>
          <div
            style={{
              background: v["--site-surface-alt"],
              border: `1px solid ${v["--site-border-soft"]}`,
              padding: sizes(4),
            }}
          >
            <div
              style={{
                background: v["--site-input-bg"],
                color: v["--site-muted"],
                border: `1px solid ${v["--site-input-border"]}`,
                fontSize: sizes(8),
                padding: `1px ${sizes(4)}px`,
              }}
            >
              search members…
            </div>
          </div>
          <div
            style={{
              background: v["--site-table-head-bg"],
              color: v["--site-table-head-text"],
              border: `1px solid ${v["--site-table-head-border"]}`,
              fontSize: sizes(8),
              padding: `1px ${sizes(4)}px`,
            }}
          >
            Friends (12)
          </div>
          <div style={{ display: "flex", gap: sizes(3), flexWrap: "wrap" }}>
            <span
              style={{
                background: v["--site-tag-bg"],
                color: v["--site-tag-text"],
                border: `1px solid ${v["--site-tag-border"]}`,
                fontSize: sizes(7),
                padding: `0 ${sizes(3)}px`,
              }}
            >
              emo
            </span>
            <span
              style={{
                background: v["--site-accent-tint"],
                color: v["--site-accent-ink"],
                border: `1px solid ${v["--site-accent-border"]}`,
                fontSize: sizes(7),
                padding: `0 ${sizes(3)}px`,
              }}
            >
              scene
            </span>
            <span
              style={{
                background: v["--site-highlight-bg"],
                color: v["--site-highlight-text"],
                border: `1px solid ${v["--site-highlight-border"]}`,
                fontSize: sizes(7),
                padding: `0 ${sizes(3)}px`,
              }}
            >
              staff pick
            </span>
          </div>
          <div
            style={{
              background: v["--site-footer-bg"],
              color: v["--site-footer-text"],
              border: `1px solid ${v["--site-footer-border"]}`,
              fontSize: sizes(7),
              padding: `${sizes(3)}px ${sizes(4)}px`,
            }}
          >
            © RetroSpace — footer
          </div>
        </div>
      </div>
    </div>
  );
}
