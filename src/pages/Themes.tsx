import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  Btn,
  BtnLink,
  Empty,
  Loading,
  Notice,
  Select,
  TextInput,
} from "@/components/retro";
import { ThemeFrame } from "@/components/ThemeFrame";
import { ThemeStudio } from "@/components/ThemeStudio";
import {
  THEME_CATEGORIES,
  buildThemeCss,
  normalizeSettings,
} from "@/convex/lib/themeCore";
import { timeAgo } from "@/lib/format";
import { SAMPLE_DATA, type SampleData } from "@/lib/sampleProfile";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

type ThemeSummary = {
  _id: Id<"themes">;
  name: string;
  description: string;
  category: string;
  tags: string[];
  likeCount: number;
  favoriteCount: number;
  installCount: number;
  staffPick: boolean;
  version: number;
  remixOfName: string | null;
  remixOfCreator: string | null;
  updatedAt: number;
  preview: Record<string, unknown>;
  owner: {
    handle: string;
    displayName: string;
    avatarUrl?: string;
  } | null;
  /** Set on the site's own pre-built layouts, which no member owns. */
  curator: string | null;
  /** The pictures and songs the layout brings to your profile. */
  assets?: {
    avatarUrl: string;
    song: { title: string; artist: string } | null;
    songCount: number;
  };
  liked?: boolean;
  favorited?: boolean;
};

const SORTS = [
  { value: "trending", label: "trending now" },
  { value: "popular", label: "most used" },
  { value: "new", label: "newest" },
  { value: "staff", label: "staff picks" },
  { value: "updated", label: "recently updated" },
];

/** The two shelves of the gallery: member layouts and the site's own. */
const LAYOUT_SOURCES = [
  { id: "all", label: "All layouts" },
  { id: "community", label: "Community made" },
  { id: "site", label: "Site made" },
] as const;

type LayoutSource = (typeof LAYOUT_SOURCES)[number]["id"];

function ThemeCard({
  theme,
  onLike,
  onFavorite,
  onDelete,
  busy,
}: {
  theme: ThemeSummary;
  onLike: () => void;
  onFavorite: () => void;
  /** Only set on layouts this member made: nobody else may delete them. */
  onDelete?: () => void;
  busy: boolean;
}) {
  const settings = normalizeSettings(theme.preview);
  const css = buildThemeCss(settings);
  // the card's preview is the layout's own face and song, not a stand-in, so
  // you can see what installing it will put on your profile
  const sample: SampleData = {
    ...SAMPLE_DATA,
    avatarUrl: theme.assets?.avatarUrl || "",
    songTitle: theme.assets?.song?.title || SAMPLE_DATA.songTitle,
    songArtist: theme.assets?.song?.artist || SAMPLE_DATA.songArtist,
  };
  return (
    <div className="retro-box">
      <div className="retro-box-title">
        <span>{theme.name}</span>
        <span style={{ fontWeight: "normal", fontSize: 10 }}>
          {theme.category}
        </span>
      </div>
      <div className="retro-box-body">
        <Link to={`/themes/${theme._id}`} style={{ display: "block" }}>
          <ThemeFrame
            settings={settings}
            css={css}
            data={sample}
            height={200}
            frameHeight={640}
          />
        </Link>
        <div className="retro-meta" style={{ marginTop: 4, minHeight: 28 }}>
          {theme.description || "No description yet."}
        </div>
        <div className="retro-meta">
          {theme.assets?.song || theme.assets?.avatarUrl
            ? `brings ${
                theme.assets?.avatarUrl ? "its profile picture" : "no picture"
              } and ${theme.assets?.songCount ?? 0} song${
                (theme.assets?.songCount ?? 0) === 1 ? "" : "s"
              } to your profile`
            : "styling only — no pictures or songs bundled"}
        </div>
        <div className="retro-meta">
          preview above is a sample profile, not a real member
        </div>
        <div className="retro-meta">
          {theme.owner ? (
            <>
              by{" "}
              <Link to={`/profile/${theme.owner.handle}`}>
                {theme.owner.displayName}
              </Link>
            </>
          ) : theme.curator ? (
            <>
              <b>{theme.curator}</b> official starter layout — not built by any
              member
            </>
          ) : (
            "by a deleted member"
          )}{" "}
          · v{theme.version} · updated {timeAgo(theme.updatedAt)}
        </div>
        {theme.remixOfName ? (
          <div className="retro-meta">
            remix of “{theme.remixOfName}”
            {theme.remixOfCreator ? ` by @${theme.remixOfCreator}` : ""}
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
            alignItems: "center",
            marginTop: 4,
          }}
        >
          <Btn small onClick={onLike} disabled={busy}>
            {theme.liked ? "♥" : "♡"} {theme.likeCount}
          </Btn>
          <Btn small onClick={onFavorite} disabled={busy}>
            {theme.favorited ? "★ saved" : "☆ save"}
          </Btn>
          <span className="retro-meta">↓ {theme.installCount} uses</span>
          <BtnLink to={`/themes/${theme._id}`} small variant="primary">
            Preview
          </BtnLink>
          {onDelete ? (
            <Btn small onClick={onDelete} disabled={busy} title="Delete your layout">
              delete
            </Btn>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function Themes() {
  const session = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("trending");
  const [source, setSource] = useState<LayoutSource>("all");
  // the search box follows ?q= until the member types their own words
  const [termDraft, setTermDraft] = useState<string | null>(null);
  const term = termDraft ?? params.get("q") ?? "";
  const themes = useQuery(api.themes.gallery, { category, sort, term, limit: 60 });
  const counts = useQuery(api.themes.categories);
  // The two shelves are told apart by the `curator` field every published
  // layout already carries, so the split is computed here rather than asking
  // the server for a new argument — the gallery keeps working on a deployment
  // that predates the filter.
  const catalogue = useQuery(api.themes.gallery, {
    category: "all",
    sort: "new",
    term: "",
    limit: 60,
  });
  const sourceCounts = useMemo(() => {
    const rows = catalogue ?? [];
    return {
      all: rows.length,
      community: rows.filter((row) => !row.curator).length,
      site: rows.filter((row) => row.curator).length,
    };
  }, [catalogue]);
  const visible = useMemo(
    () =>
      (themes ?? []).filter(
        (theme) =>
          source === "all" || (theme.curator ? "site" : "community") === source,
      ),
    [themes, source],
  );
  const sourceLabel = LAYOUT_SOURCES.find((option) => option.id === source)?.label;
  const toggleLike = useMutation(api.themes.toggleLike);
  const toggleFavorite = useMutation(api.themes.toggleFavorite);
  const removeTheme = useMutation(api.themes.remove);
  const { busy, error, ok, run } = useSubmit();

  return (
    <div>
      <div className="retro-page-head">
        <div>
          <h1>Layout gallery</h1>
          <p className="retro-meta" style={{ margin: 0 }}>
            {themes ? `${visible.length} layouts` : "loading"}
            {source !== "all" ? ` · ${sourceLabel?.toLowerCase()}` : ""} · install
            any of them, then make it yours. Credit stays with the creator.
          </p>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {session.profile ? (
            <BtnLink to="/editor" variant="primary" small>
              Make a layout
            </BtnLink>
          ) : (
            <BtnLink to="/signup" variant="primary" small>
              Sign up to install
            </BtnLink>
          )}
          <BtnLink to="/learn" small>
            Learn CSS
          </BtnLink>
        </div>
      </div>

      <ThemeStudio />

      <div className="retro-box">
        <div className="retro-box-title">
          <span>Find a look</span>
        </div>
        <div className="retro-box-body">
          <div
            className="theme-gallery-groups"
            role="group"
            aria-label="Layout source"
            style={{ marginBottom: 5 }}
          >
            {LAYOUT_SOURCES.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`theme-gallery-chip${source === option.id ? " is-active" : ""}`}
                aria-pressed={source === option.id}
                onClick={() => setSource(option.id)}
              >
                {option.label}
                <span>{sourceCounts ? sourceCounts[option.id] : "…"}</span>
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            <TextInput
              value={term}
              onChange={(event) => setTermDraft(event.target.value)}
              placeholder="search layouts, tags, moods…"
              style={{ width: 240 }}
            />
            <Select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">all categories</option>
              {THEME_CATEGORIES.map((choice) => (
                <option key={choice} value={choice}>
                  {choice}
                  {counts ? ` (${counts.find((row) => row.category === choice)?.count ?? 0})` : ""}
                </option>
              ))}
            </Select>
            <Select value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORTS.map((choice) => (
                <option key={choice.value} value={choice.value}>
                  {choice.label}
                </option>
              ))}
            </Select>
            <span className="retro-meta" style={{ alignSelf: "center" }}>
              {term.trim() ? `matching “${term.trim()}”` : "every layout is free"}
            </span>
          </div>
        </div>
      </div>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      {themes === undefined ? (
        <Loading what="layouts" />
      ) : visible.length === 0 ? (
        <Empty>
          Nothing matched. Try “all categories” or “all layouts”, or{" "}
          <Link to="/editor">make the first one</Link>.
        </Empty>
      ) : (
        <>
          {sort === "staff" || sort === "trending" ? (
            <div className="retro-staff-row">
              <b>Editor's picks:</b>{" "}
              {visible.filter((theme) => theme.staffPick).length > 0
                ? visible
                    .filter((theme) => theme.staffPick)
                    .slice(0, 3)
                    .map((theme, index) => (
                      <span key={theme._id}>
                        {index > 0 ? " · " : ""}
                        <Link to={`/themes/${theme._id}`}>{theme.name}</Link>
                      </span>
                    ))
                : "the community decides this week."}
            </div>
          ) : null}
          <div className="retro-grid-3">
            {visible.map((theme) => (
              <ThemeCard
                key={theme._id}
                theme={theme as ThemeSummary}
                busy={busy}
                onLike={() => {
                  if (!session.profile) {
                    navigate("/login?returnTo=/themes");
                    return;
                  }
                  void run(() => toggleLike({ themeId: theme._id }));
                }}
                onFavorite={() => {
                  if (!session.profile) {
                    navigate("/login?returnTo=/themes");
                    return;
                  }
                  void run(() => toggleFavorite({ themeId: theme._id }));
                }}
                onDelete={
                  session.profile && theme.owner?.handle === session.profile.handle
                    ? () => {
                        if (
                          !window.confirm(
                            `Delete “${theme.name}” permanently? Its saved versions, likes and saves are removed too. Anyone already using it keeps their copy.`,
                          )
                        )
                          return;
                        void run(
                          () => removeTheme({ themeId: theme._id }),
                          `Deleted “${theme.name}”.`,
                        );
                      }
                    : undefined
                }
              />
            ))}
          </div>
        </>
      )}

      <div className="retro-box" style={{ marginTop: 10 }}>
        <div className="retro-box-title">
          <span>Publish your own</span>
        </div>
        <div className="retro-box-body">
          <p style={{ marginTop: 0 }}>
            Every layout you build in the editor can be published here. Your
            profile stays separate — editing your own copy never changes the
            version other people installed.
          </p>
          <BtnLink to="/editor" small variant="primary">
            Open the editor
          </BtnLink>{" "}
          <BtnLink to="/me" small>
            My layouts
          </BtnLink>
        </div>
      </div>
    </div>
  );
}
