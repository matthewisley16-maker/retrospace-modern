import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  Avatar,
  Box,
  Btn,
  BtnLink,
  Empty,
  Loading,
  Notice,
  TextArea,
} from "@/components/retro";
import { ThemeFrame } from "@/components/ThemeFrame";
import {
  buildThemeCss,
  normalizeSettings,
  safeImageUrl,
} from "@/convex/lib/themeCore";
import { SAMPLE_DATA, SAMPLE_SONG_URL, type SampleData } from "@/lib/sampleProfile";
import { formatDateTime, timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useNavigate, useParams } from "react-router";
import { useState } from "react";
import { Link } from "react-router";

export default function ThemeDetail() {
  const { themeId = "" } = useParams();
  const navigate = useNavigate();
  const session = useSession();
  const data = useQuery(api.themes.byId, { themeId: themeId as Id<"themes"> });
  const install = useMutation(api.themes.useTheme);
  const duplicate = useMutation(api.themes.duplicate);
  const like = useMutation(api.themes.toggleLike);
  const favorite = useMutation(api.themes.toggleFavorite);
  const publish = useMutation(api.themes.setPublished);
  const remove = useMutation(api.themes.remove);
  const restore = useMutation(api.themes.restoreVersion);
  const report = useMutation(api.interactions.report);
  const { busy, error, ok, run } = useSubmit();
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");

  if (data === undefined) return <Loading what="layout" />;
  if (data === null) {
    return (
      <Box title="Layout not found">
        <p style={{ marginTop: 0 }}>That layout has been deleted.</p>
        <BtnLink to="/themes" small>
          Back to the gallery
        </BtnLink>
      </Box>
    );
  }

  const theme = data.theme;
  const settings = normalizeSettings(theme.settings);
  // rebuild rather than trusting the stored css: older saves wrapped picture
  // URLs incorrectly, which hides banner and background pictures
  const css = buildThemeCss(settings, settings.advancedCss);
  // the layout's own pictures and songs: the preview shows its real face and
  // plays its real track instead of the generic sample ones
  const assets = theme.assets;
  const sample: SampleData = {
    ...SAMPLE_DATA,
    avatarUrl: assets?.avatarUrl || "",
    songTitle: assets?.song?.title || SAMPLE_DATA.songTitle,
    songArtist: assets?.song?.artist || SAMPLE_DATA.songArtist,
    songUrl: assets?.song?.url || SAMPLE_SONG_URL,
  };
  const songs = assets?.playlist ?? [];
  // a picture may be an absolute link or one of the pictures this site serves
  // (the official layouts' artwork lives in public/themes/art)
  const backgroundPicture = safeImageUrl(settings.background.imageUrl);
  const bannerPicture = safeImageUrl(settings.banner.imageUrl);
  const decorationPictures = settings.decorations.filter(
    (decoration) => decoration.kind === "image",
  ).length;
  const pictureCount =
    (assets?.avatarUrl ? 1 : 0) +
    (backgroundPicture ? 1 : 0) +
    (bannerPicture ? 1 : 0) +
    decorationPictures;

  function exportCss() {
    const blob = new Blob(
      [`/* ${theme.name} — exported from RetroSpace */\n\n${css}\n`],
      { type: "text/css" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${theme.name.replace(/[^a-z0-9-_]+/gi, "-").toLowerCase()}.css`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="retro-page-head">
        <div>
          <h1>{theme.name}</h1>
          <p className="retro-meta" style={{ margin: 0 }}>
            {theme.category} · v{theme.version} · updated {timeAgo(theme.updatedAt)} ·{" "}
            {theme.installCount} profile{theme.installCount === 1 ? "" : "s"} using it
          </p>
          {theme.curator ? (
            <p className="retro-meta" style={{ margin: 0 }}>
              official starter layout published by <b>{theme.curator}</b> — no
              member account owns it
            </p>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <Btn
            small
            variant="primary"
            disabled={busy || !session.profile}
            onClick={() =>
              run(async () => {
                await install({ themeId: theme._id });
                navigate(`/profile/${session.profile?.handle ?? ""}`);              }, "Layout installed — its picture, music and styling are on your profile.")}
          >
            Use this layout
          </Btn>
          <Btn
            small
            disabled={busy || !session.profile}
            onClick={() =>
              run(async () => {
                const copy = await duplicate({ themeId: theme._id });
                navigate(`/editor?theme=${copy}`);
              }, "Your own copy is ready in the editor.")
            }
          >
            Customize a copy
          </Btn>
          <Btn small onClick={exportCss}>
            Export CSS
          </Btn>
        </div>
      </div>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}
      {!session.profile ? (
        <Notice kind="info">
          <Link to="/login">Log in</Link> to install this layout, save it, or
          leave a like.
        </Notice>
      ) : null}

      <div className="retro-two-col">
        <div style={{ flex: "1 1 620px", minWidth: 0 }}>
          <Box
            title="Preview on a sample profile"
            right={
              <span style={{ fontWeight: "normal", fontSize: 10 }}>
                scaled down · your own words will replace these
              </span>
            }
          >
            <ThemeFrame
              settings={settings}
              css={css}
              data={sample}
              height={520}
              frameHeight={1500}
              interactive
            />
            <p className="retro-meta" style={{ margin: "4px 0 0" }}>
              {assets?.avatarUrl || assets?.song
                ? "This preview uses the layout's own profile picture and song — press play to hear the track bundled with it."
                : "The sample profile has its own picture and song so you can see how both look — press play in the player above to hear the sample track."}
            </p>
          </Box>

          <Box title="About this layout">
            <p style={{ marginTop: 0 }}>{theme.description || "No description yet."}</p>
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap", marginBottom: 4 }}>
              {theme.tags.map((tag) => (
                <Link key={tag} to={`/themes?q=${encodeURIComponent(tag)}`} className="retro-tag">
                  #{tag}
                </Link>
              ))}
            </div>
            {theme.remixOfName ? (
              <p className="retro-meta" style={{ marginBottom: 0 }}>
                Remix of “{theme.remixOfName}”
                {theme.remixOfCreator ? (
                  <>
                    {" "}
                    by{" "}
                    <Link to={`/profile/${theme.remixOfCreator}`}>
                      @{theme.remixOfCreator}
                    </Link>
                  </>
                ) : null}
                . The original creator keeps the credit.
              </p>
            ) : null}
          </Box>

          <Box title="Pictures and music included">
            {pictureCount === 0 && songs.length === 0 ? (
              <p style={{ marginTop: 0 }} className="retro-meta">
                This layout is styling only — it brings no pictures or songs.
              </p>
            ) : (
              <p style={{ marginTop: 0 }} className="retro-meta">
                Installing this layout puts these on your own profile too. Your
                own styling is replaced; nothing you already uploaded is
                deleted.
              </p>
            )}
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 5 }}>
              {assets?.avatarUrl ? (
                <a
                  href={assets.avatarUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  title="Profile picture bundled with this layout"
                >
                  <img
                    src={assets.avatarUrl}
                    alt="Layout profile picture"
                    style={{
                      width: 64,
                      height: 64,
                      objectFit: "cover",
                      border: "1px solid var(--site-border, #6699cc)",
                    }}
                  />
                </a>
              ) : null}
              {backgroundPicture ? (
                <a
                  href={backgroundPicture}
                  target="_blank"
                  rel="noreferrer noopener"
                  title="Background picture"
                >
                  <img
                    src={backgroundPicture}
                    alt="Layout background picture"
                    style={{
                      width: 64,
                      height: 64,
                      objectFit: "cover",
                      border: "1px solid var(--site-border, #6699cc)",
                    }}
                  />
                </a>
              ) : null}
              {bannerPicture ? (
                <a
                  href={bannerPicture}
                  target="_blank"
                  rel="noreferrer noopener"
                  title="Banner picture"
                >
                  <img
                    src={bannerPicture}
                    alt="Layout banner picture"
                    style={{
                      width: 64,
                      height: 64,
                      objectFit: "cover",
                      border: "1px solid var(--site-border, #6699cc)",
                    }}
                  />
                </a>
              ) : null}
            </div>
            <div className="retro-meta" style={{ marginBottom: 4 }}>
              {pictureCount} picture{pictureCount === 1 ? "" : "s"}
              {decorationPictures > 0
                ? ` (including ${decorationPictures} decoration picture${
                    decorationPictures === 1 ? "" : "s"
                  })`
                : ""}
              {" · "}
              {songs.length} song{songs.length === 1 ? "" : "s"} bundled
            </div>
            {assets?.song ? (
              <div className="retro-subbox" style={{ marginBottom: 4 }}>
                <b>Profile song:</b> {assets.song.title} — {assets.song.artist}
                {assets.song.url ? (
                  <>
                    <br />
                    <audio controls preload="none" src={assets.song.url} style={{ width: "100%", marginTop: 3 }} />
                  </>
                ) : null}
              </div>
            ) : null}
            {songs.length > 0 ? (
              <table className="retro-table">
                <thead>
                  <tr>
                    <th>Song</th>
                    <th>Artist</th>
                  </tr>
                </thead>
                <tbody>
                  {songs.map((song) => (
                    <tr key={song.id}>
                      <td>{song.title}</td>
                      <td className="retro-meta">{song.artist}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </Box>

          {theme.imageRefs && theme.imageRefs.length > 0 ? (
            <Box title={`Images used (${theme.imageRefs.length})`}>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                {theme.imageRefs.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noreferrer noopener"
                    title={url}
                  >
                    <img
                      src={url}
                      alt=""
                      style={{
                        width: 64,
                        height: 64,
                        objectFit: "cover",
                        border: "1px solid var(--site-border, #6699cc)",
                      }}
                    />
                  </a>
                ))}
              </div>
              {theme.imageCredits && theme.imageCredits.length > 0 ? (
                <table className="retro-table" style={{ marginTop: 5 }}>
                  <thead>
                    <tr>
                      <th>Picture</th>
                      <th>Creator</th>
                      <th>Licence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {theme.imageCredits.map((credit) => (
                      <tr key={credit.url}>
                        <td>
                          {credit.sourceUrl ? (
                            <a
                              href={credit.sourceUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                            >
                              {credit.title}
                            </a>
                          ) : (
                            credit.title
                          )}
                        </td>
                        <td>{credit.creator}</td>
                        <td>
                          {credit.licenseUrl ? (
                            <a
                              href={credit.licenseUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                            >
                              {credit.license}
                            </a>
                          ) : (
                            credit.license
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              <p className="retro-meta" style={{ marginBottom: 0 }}>
                {theme.imageCredits && theme.imageCredits.length > 0
                  ? "Credit is listed above — keep it when you reuse the layout, and check the source page before reusing a picture elsewhere."
                  : "Chosen by the creator. Check the licence at each source before reusing a picture, and credit the creator where required."}
              </p>
            </Box>
          ) : null}

          {data.isOwner ? (
            <Box title="Owner tools">
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                <BtnLink to={`/editor?theme=${theme._id}`} small variant="primary">
                  Edit in the visual editor
                </BtnLink>
                <Btn
                  small
                  disabled={busy}
                  onClick={() =>
                    run(
                      () => publish({ themeId: theme._id, published: !theme.published }),
                      theme.published
                        ? "Unpublished — only you can see it now."
                        : "Published to the gallery.",
                    )
                  }
                >
                  {theme.published ? "Unpublish" : "Publish"}
                </Btn>
                <Btn
                  small
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      if (!window.confirm("Delete this layout permanently?")) return;
                      await remove({ themeId: theme._id });
                      navigate("/themes");
                    }, "Layout deleted.")
                  }
                >
                  Delete
                </Btn>
              </div>
            </Box>
          ) : null}

          <Box title={`Version history (${data.versionCount})`}>
            {data.versions.length === 0 ? (
              <Empty>No saved versions.</Empty>
            ) : (
              <table className="retro-table">
                <thead>
                  <tr>
                    <th style={{ width: 60 }}>Version</th>
                    <th>Note</th>
                    <th style={{ width: 150 }}>Saved</th>
                    <th style={{ width: 90 }} />
                  </tr>
                </thead>
                <tbody>
                  {data.versions.map((version) => (
                    <tr key={version._id}>
                      <td>v{version.version}</td>
                      <td>{version.note || "—"}</td>
                      <td className="retro-meta">{formatDateTime(version.createdAt)}</td>
                      <td>
                        {data.isOwner ? (
                          <Btn
                            small
                            disabled={busy}
                            onClick={() =>
                              run(
                                () =>
                                  restore({
                                    themeId: theme._id,
                                    version: version.version,
                                  }),
                                `Restored v${version.version}.`,
                              )
                            }
                          >
                            restore
                          </Btn>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>
        </div>

        <div style={{ flex: "0 1 260px", minWidth: 230 }}>
          <Box title="Created by">
            {data.owner ? (
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <Avatar
                  name={data.owner.displayName}
                  url={data.owner.avatarUrl}
                  size={48}
                />
                <div>
                  <Link to={`/profile/${data.owner.handle}`}>
                    <b>{data.owner.displayName}</b>
                  </Link>
                  <div className="retro-meta">@{data.owner.handle}</div>
                  <Link to={`/creator/${data.owner.handle}`} className="retro-meta">
                    all their layouts
                  </Link>
                </div>
              </div>
            ) : (
              <span className="retro-meta">Creator account deleted.</span>
            )}
          </Box>

          <Box title="Community">
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
              <Btn
                small
                disabled={busy || !session.profile}
                onClick={() => run(() => like({ themeId: theme._id }))}
              >
                {data.liked ? "♥ liked" : "♡ like"} ({theme.likeCount})
              </Btn>
              <Btn
                small
                disabled={busy || !session.profile}
                onClick={() => run(() => favorite({ themeId: theme._id }))}
              >
                {data.favorited ? "★ saved" : "☆ save"} ({theme.favoriteCount})
              </Btn>
            </div>
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              {theme.installCount} install{theme.installCount === 1 ? "" : "s"} ·{" "}
              {theme.published ? "published" : "private"} · staff pick:{" "}
              {theme.staffPick ? "yes" : "not yet"}
            </p>
            {!data.isOwner ? (
              <div style={{ marginTop: 5 }}>
                <Btn small onClick={() => setReportOpen((value) => !value)}>
                  Report this layout
                </Btn>
                {reportOpen ? (
                  <div style={{ marginTop: 4 }}>
                    <TextArea
                      rows={2}
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="What's wrong with it?"
                    />
                    <Btn
                      small
                      variant="primary"
                      disabled={busy}
                      onClick={() =>
                        run(
                          () =>
                            report({
                              targetKind: "theme",
                              targetId: String(theme._id),
                              reason,
                            }),
                          "Report sent to the moderation queue.",
                        ).then(() => {
                          setReportOpen(false);
                          setReason("");
                        })
                      }
                    >
                      Send report
                    </Btn>
                  </div>
                ) : null}
              </div>
            ) : null}
          </Box>

          <Box title="Safe by design">
            <p style={{ marginTop: 0 }} className="retro-meta">
              Previews run inside a sandboxed frame. A layout's CSS is compiled
              and scoped to the profile, and its HTML is scrubbed of scripts,
              frames and event handlers, so it can never touch the rest of the
              site or anyone's account.
            </p>
            <BtnLink to="/learn" small>
              How layouts work
            </BtnLink>
          </Box>
        </div>
      </div>
    </div>
  );
}
