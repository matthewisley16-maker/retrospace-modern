import { api } from "@/convex/_generated/api";
import {
  Avatar,
  Box,
  BtnLink,
  Empty,
  Loading,
  Notice,
} from "@/components/retro";
import { ThemeFrame } from "@/components/ThemeFrame";
import { buildThemeCss, normalizeSettings } from "@/convex/lib/themeCore";
import { sceneLabel, timeAgo } from "@/lib/format";
import { useQuery } from "convex/react";
import { Link, useParams } from "react-router";

export default function Creator() {
  const { handle = "" } = useParams();
  const data = useQuery(api.profiles.creator, { handle });

  if (data === undefined) return <Loading what="creator" />;
  if (data.profile === null) {
    return (
      <Box title="Creator not found">
        <p style={{ marginTop: 0 }}>No member called @{handle}.</p>
        <BtnLink to="/themes" small>
          Back to the gallery
        </BtnLink>
      </Box>
    );
  }

  const profile = data.profile;

  return (
    <div>
      <div className="retro-page-head">
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Avatar name={profile.displayName} url={profile.avatarUrl} size={64} />
          <div>
            <h1 style={{ margin: 0 }}>{profile.displayName}</h1>
            <p className="retro-meta" style={{ margin: 0 }}>
              @{profile.handle} · {sceneLabel(profile.scene)} · {data.friends}{" "}
              friends · active {timeAgo(profile.lastActiveAt)}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to={`/profile/${profile.handle}`} small variant="primary">
            Open profile
          </BtnLink>
          <BtnLink to="/themes" small>
            Gallery
          </BtnLink>
        </div>
      </div>

      <Box title={`About ${profile.displayName.split(" ")[0]}`}>
        <p style={{ marginTop: 0 }}>{profile.headline}</p>
        <div className="retro-meta">
          {profile.location ? `${profile.location} · ` : ""}
          {profile.profileViews.toLocaleString()} profile views
        </div>
      </Box>

      <Box title={`Published layouts (${data.themes.length})`}>
        {data.themes.length === 0 ? (
          <Empty>
            Nothing published yet.{" "}
            <Link to="/editor">Make a layout</Link> and share it with everyone.
          </Empty>
        ) : (
          <div className="retro-grid-3">
            {data.themes.map((theme) => {
              const settings = normalizeSettings(theme.settings);
              return (
                <div key={theme._id} className="retro-box">
                  <div className="retro-box-title">
                    <span>{theme.name}</span>
                    <span style={{ fontWeight: "normal", fontSize: 10 }}>
                      {theme.category}
                    </span>
                  </div>
                  <div className="retro-box-body">
                    <Link to={`/themes/${theme._id}`}>
                      <ThemeFrame
                        settings={settings}
                        css={buildThemeCss(settings)}
                        height={190}
                        frameHeight={620}
                      />
                    </Link>
                    <div className="retro-meta" style={{ marginTop: 4 }}>
                      v{theme.version} · {theme.likeCount} likes ·{" "}
                      {theme.installCount} installs
                    </div>
                    <div className="retro-meta">
                      updated {timeAgo(theme.updatedAt)}
                    </div>
                    {theme.remixOfName ? (
                      <div className="retro-meta">
                        remix of “{theme.remixOfName}”
                      </div>
                    ) : null}
                    <div style={{ marginTop: 4 }}>
                      <BtnLink to={`/themes/${theme._id}`} small variant="primary">
                        Preview & install
                      </BtnLink>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Box>

      {data.themes.some((theme) => theme.remixOfCreator) ? (
        <Notice kind="info">
          Some of these layouts are remixes. Original creators stay credited on
          every version, forever — that is the deal.
        </Notice>
      ) : null}
    </div>
  );
}
