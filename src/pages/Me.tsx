import { api } from "@/convex/_generated/api";
import {
  Avatar,
  Box,
  Btn,
  BtnLink,
  Empty,
  Loading,
  Notice,
} from "@/components/retro";
import { ThemeFrame } from "@/components/ThemeFrame";
import { buildThemeCss, normalizeSettings } from "@/convex/lib/themeCore";
import { timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { Link } from "react-router";

export default function Me() {
  const session = useSession();
  const mine = useQuery(api.themes.mine);
  const friends = useQuery(api.friends.list, {});
  const requests = useQuery(api.friends.requests);
  const notifications = useQuery(api.interactions.notifications);
  const markRead = useMutation(api.interactions.markNotificationsRead);
  const removeTheme = useMutation(api.themes.remove);
  const { busy, error, ok, run } = useSubmit();

  if (session.isLoading) return <Loading what="your page" />;

  if (!session.profile) {
    return (
      <Box title="My page">
        <p style={{ marginTop: 0 }}>
          You are not signed in, so there is no page to show yet.
        </p>
        <BtnLink to="/signup" variant="primary" small>
          Create a profile
        </BtnLink>{" "}
        <BtnLink to="/login" small>
          Log in
        </BtnLink>
      </Box>
    );
  }

  const profile = session.profile;

  return (
    <div>
      <div className="retro-page-head">
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Avatar name={profile.displayName} url={profile.avatarUrl} size={64} />
          <div>
            <h1 style={{ margin: 0 }}>{profile.displayName}</h1>
            <p className="retro-meta" style={{ margin: 0 }}>
              @{profile.handle} · {profile.moodEmoticon} {profile.headline} ·{" "}
              {profile.profileViews.toLocaleString()} views · active{" "}
              {timeAgo(profile.lastActiveAt)}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to={`/profile/${profile.handle}`} small variant="primary">
            View my profile
          </BtnLink>
          <BtnLink to="/editor" small>
            Edit layout
          </BtnLink>
          <BtnLink to="/settings" small>
            Settings
          </BtnLink>
        </div>
      </div>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      {requests && requests.incoming.length > 0 ? (
        <Notice kind="info">
          <b>{requests.incoming.length} friend request{requests.incoming.length === 1 ? "" : "s"}</b>{" "}
          waiting.{" "}
          <Link to="/friends?tab=requests">Deal with them before the guilt builds.</Link>
        </Notice>
      ) : null}

      <div className="retro-grid-4">
        <div className="retro-stat">
          <b>{friends?.total ?? 0}</b>
          <span>friends</span>
          <Link to="/friends">manage</Link>
        </div>
        <div className="retro-stat">
          <b>{mine?.themes.length ?? 0}</b>
          <span>layouts</span>
          <Link to="/editor">make one</Link>
        </div>
        <div className="retro-stat">
          <b>{mine?.favorites.length ?? 0}</b>
          <span>saved layouts</span>
          <Link to="/themes">browse</Link>
        </div>
        <div className="retro-stat">
          <b>{session.badges.messages}</b>
          <span>unread mail</span>
          <Link to="/messages">open inbox</Link>
        </div>
      </div>

      <Box
        title="Notifications"
        right={
          notifications && notifications.unread > 0 ? (
            <button
              type="button"
              className="retro-linkish"
              style={{ color: "var(--site-title-text, #ffffff)", fontSize: 10 }}
              onClick={() => void markRead({})}
            >
              mark all read ({notifications.unread})
            </button>
          ) : undefined
        }
      >
        {notifications === undefined ? (
          <Loading what="notifications" />
        ) : notifications.items.length === 0 ? (
          <Empty>No notifications yet. Comments, mail and friend requests land here.</Empty>
        ) : (
          notifications.items.slice(0, 12).map((item) => (
            <div
              key={item._id}
              style={{
                padding: "3px 0",
                borderBottom: "1px dotted var(--site-border, #cccccc)",
                fontWeight: item.readAt ? "normal" : "bold",
              }}
            >
              <Link to={item.href}>{item.text}</Link>{" "}
              <span className="retro-meta">· {timeAgo(item.createdAt)}</span>
            </div>
          ))
        )}
      </Box>

      <Box title="My layouts">
        <p style={{ marginTop: 0 }} className="retro-meta">
          Published layouts appear on your creator page and in the gallery.
          Private ones are only yours.
        </p>
        {mine === undefined ? (
          <Loading what="your layouts" />
        ) : mine.themes.length === 0 ? (
          <Empty>
            No layouts yet.{" "}
            <Link to="/editor">Open the editor</Link> — presets make it quick.
          </Empty>
        ) : (
          <div className="retro-grid-3">
            {mine.themes.map((theme) => {
              const settings = normalizeSettings(theme.preview);
              return (
                <div key={theme._id} className="retro-box">
                  <div className="retro-box-title">
                    <span>{theme.name}</span>
                    <span style={{ fontWeight: "normal", fontSize: 10 }}>
                      {theme.published ? "public" : "private"}
                    </span>
                  </div>
                  <div className="retro-box-body">
                    <Link to={`/themes/${theme._id}`}>
                      {/* tall enough to show the picture and the song, not just
                          the banner (see lib/previewFrame.ts) */}
                      <ThemeFrame
                        settings={settings}
                        css={buildThemeCss(settings)}
                        height={200}
                        frameHeight={560}
                      />
                    </Link>
                    <div className="retro-meta" style={{ marginTop: 3 }}>
                      v{theme.version} · {theme.installCount} installs ·{" "}
                      {theme.likeCount} likes
                    </div>
                    <div style={{ marginTop: 3, display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <BtnLink to={`/editor?theme=${theme._id}`} small>
                        edit
                      </BtnLink>
                      <BtnLink to={`/themes/${theme._id}`} small>
                        open
                      </BtnLink>
                      <Btn
                        small
                        disabled={busy}
                        title="Delete this layout for good"
                        onClick={() => {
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
                        }}
                      >
                        delete
                      </Btn>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Box>

      <Box title="Saved layouts">
        {mine === undefined ? (
          <Loading what="favourites" />
        ) : mine.favorites.length === 0 ? (
          <Empty>
            Nothing saved. Press ☆ save on any layout in the{" "}
            <Link to="/themes">gallery</Link>.
          </Empty>
        ) : (
          <div className="retro-grid-3">
            {mine.favorites.map((theme) => {
              const settings = normalizeSettings(theme.preview);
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
                        height={200}
                        frameHeight={540}
                      />
                    </Link>
                    <div className="retro-meta" style={{ marginTop: 3 }}>
                      by{" "}
                      {theme.owner ? (
                        <Link to={`/profile/${theme.owner.handle}`}>
                          {theme.owner.displayName}
                        </Link>
                      ) : (
                        "deleted member"
                      )}
                    </div>
                    <div style={{ marginTop: 3 }}>
                      <BtnLink to={`/themes/${theme._id}`} small variant="primary">
                        preview
                      </BtnLink>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Box>

      <Box title="Quick links">
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to="/bulletins" small>
            Post a bulletin
          </BtnLink>
          <BtnLink to="/blogs" small>
            Write a blog
          </BtnLink>
          <BtnLink to="/music" small>
            My playlist
          </BtnLink>
          <BtnLink to="/groups" small>
            Groups
          </BtnLink>
          <BtnLink to="/events" small>
            Events
          </BtnLink>
          <BtnLink to="/learn" small>
            Learn CSS
          </BtnLink>
          <BtnLink to={`/creator/${profile.handle}`} small>
            My creator page
          </BtnLink>
        </div>
      </Box>
    </div>
  );
}
