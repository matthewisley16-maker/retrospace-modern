import { api } from "@/convex/_generated/api";
import { useSession } from "@/lib/session";
import { formatDateTime, timeAgo } from "@/lib/format";
import { useQuery } from "convex/react";
import { Link } from "react-router";
import { ThemeFrame } from "@/components/ThemeFrame";
import {
  Avatar,
  Box,
  BtnLink,
  Empty,
  Loading,
  UserLink,
} from "@/components/retro";
import { buildThemeCss, normalizeSettings } from "@/convex/lib/themeCore";
import { SAMPLE_DATA } from "@/lib/sampleProfile";
import { useMemo } from "react";

export default function Home() {
  const { profile } = useSession();
  const activity = useQuery(api.friends.activity);
  const recommendations = useQuery(api.profiles.recommendations);
  const bulletins = useQuery(api.interactions.bulletins, { limit: 5 });
  const themes = useQuery(api.themes.gallery, { sort: "popular", limit: 9 });
  // member layouts first, then the site's own official ones, so the box always
  // has something to show
  const featuredLayouts = useMemo(() => {
    const rows = themes ?? [];
    return [
      ...rows.filter((theme) => !theme.curator),
      ...rows.filter((theme) => theme.curator),
    ].slice(0, 3);
  }, [themes]);
  const groups = useQuery(api.content.groups, {});
  const events = useQuery(api.content.events);

  return (
    <div>
      {/* welcome band */}
      <Box
        title={
          profile
            ? `Hello, ${profile.handle}!`
            : "Welcome to RetroSpace — a place for friends"
        }
        right={
          profile ? (
            <span style={{ fontWeight: "normal", fontSize: 10 }}>
              Your last login: {formatDateTime(profile.lastActiveAt)}
            </span>
          ) : (
            <span style={{ fontWeight: "normal", fontSize: 10 }}>
              sign up free · it takes 30 seconds
            </span>
          )
        }
      >
        {profile ? (
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <Avatar name={profile.displayName} url={profile.avatarUrl} size={64} />
            <div style={{ flex: "1 1 260px", minWidth: 220 }}>
              <div>
                <b>{profile.displayName}</b> · <Link to={`/profile/${profile.handle}`}>view my profile</Link>
              </div>
              <div className="retro-meta">
                {profile.moodEmoticon} {profile.headline} ·{" "}
                {(profile.profileViews ?? 0).toLocaleString()} profile views
              </div>
              <div style={{ marginTop: 5, display: "flex", gap: 4, flexWrap: "wrap" }}>
                <BtnLink to="/editor" variant="primary" small>
                  Edit my profile
                </BtnLink>
                <BtnLink to="/themes" small>
                  Browse layouts
                </BtnLink>
                <BtnLink to="/friends" small>
                  My friends
                </BtnLink>
                <BtnLink to="/messages" small>
                  Mail
                </BtnLink>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="retro-marquee" style={{ marginBottom: 8 }}>
              <span>
                ★ NEW: describe a layout in plain English and the AI designer
                builds it ★ Share your theme with everyone ★ Top 8 is back ★
                Music, comments, bulletins and blogs — all the 2006 classics ★
              </span>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 340px", minWidth: 260 }}>
                <p style={{ marginTop: 0 }}>
                  RetroSpace is the old internet, rebuilt properly: a profile you
                  can decorate with colours, tiled backgrounds, banners, fonts
                  and sparkles — no HTML knowledge required. Pick a layout, or
                  tell the AI what mood you want and let it build the CSS.
                </p>
                <ul style={{ margin: "0 0 8px 16px", padding: 0 }}>
                  <li>Real accounts, real friends, real Top 8 politics</li>
                  <li>Comments, testimonials, mail, bulletins, blogs, groups</li>
                  <li>A community layout library you can copy and remix</li>
                  <li>An AI designer for people who have never written CSS</li>
                </ul>
                <Link to="/signup" className="retro-btn retro-btn-primary">
                  Sign up free
                </Link>{" "}
                <Link to="/login" className="retro-btn">
                  Log in to my account
                </Link>{" "}
                <Link to="/themes" className="retro-btn">
                  Look at layouts first
                </Link>
              </div>
              <div style={{ flex: "1 1 300px", minWidth: 240 }}>
                <div className="retro-subbox">
                  <b>Make it yours</b>
                  <p style={{ margin: "4px 0 0 0" }}>
                    Every profile here is a layout. Start from a preset, use the
                    visual editor, ask the AI designer, or write your own CSS.
                  </p>
                </div>
                <div className="retro-subbox">
                  <b>Members</b>
                  <p style={{ margin: "4px 0 0 0" }} className="retro-meta">
                    {recommendations
                      ? recommendations.recentlyJoined.length > 0
                        ? `${recommendations.recentlyJoined.length} recently joined`
                        : "You're early. The board is quiet for now."
                      : "loading…"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Box>

      <div style={{ display: "flex", gap: 8, alignItems: "flex-start", flexWrap: "wrap" }}>
        {/* main column */}
        <div style={{ flex: "1 1 560px", minWidth: 280 }}>
          {profile ? (
            <Box
              title="Friend activity"
              right={<Link to="/friends">manage friends</Link>}
            >
              {activity === undefined ? (
                <Loading what="activity" />
              ) : activity.length === 0 ? (
                <Empty>
                  No friend activity yet. Add a few friends and this page starts
                  to feel alive.
                </Empty>
              ) : (
                <div>
                  {activity.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        gap: 6,
                        alignItems: "flex-start",
                        padding: "3px 0",
                        borderBottom: "1px dotted var(--site-border, #cccccc)",
                      }}
                    >
                      <Avatar name={item.who} url={item.avatarUrl} size={32} />
                      <div>
                        <Link to={item.href}>{item.text}</Link>
                        <div className="retro-meta">{timeAgo(item.createdAt)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Box>
          ) : null}

          <Box title="Latest bulletins" right={<Link to="/bulletins">view board</Link>}>
            {bulletins === undefined ? (
              <Loading what="bulletins" />
            ) : bulletins.length === 0 ? (
              <Empty>No bulletins posted yet.</Empty>
            ) : (
              <div>
                {bulletins.map((bulletin) => (
                  <div
                    key={bulletin._id}
                    style={{ padding: "3px 0", borderBottom: "1px dotted var(--site-border, #cccccc)" }}
                  >
                    <b>{bulletin.title}</b>{" "}
                    <span className="retro-meta">[{bulletin.mood}]</span>
                    <div className="retro-meta">
                      posted {timeAgo(bulletin.createdAt)} by{" "}
                      {bulletin.author ? (
                        <UserLink
                          handle={bulletin.author.handle}
                          name={bulletin.author.displayName}
                        />
                      ) : (
                        "a deleted member"
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Box>

          <Box title="Recently joined" right={<Link to="/browse">browse all</Link>}>
            {recommendations === undefined ? (
              <Loading what="members" />
            ) : (
              recommendations.recentlyJoined.length === 0 ? (
                <Empty>
                  No other members have joined yet. Share the link with a friend.
                </Empty>
              ) : (
              <table className="retro-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>Pic</th>
                    <th>Member</th>
                    <th>Mood</th>
                    <th style={{ width: 90 }}>Scene</th>
                  </tr>
                </thead>
                <tbody>
                  {recommendations.recentlyJoined.map((member) => (
                    <tr key={member._id}>
                      <td>
                        <Avatar
                          name={member.displayName}
                          url={member.avatarUrl}
                          size={32}
                        />
                      </td>
                      <td>
                        <Link to={`/profile/${member.handle}`}>
                          {member.displayName}
                        </Link>
                        <div className="retro-meta">
                          @{member.handle} · {member.location || "somewhere"}
                        </div>
                      </td>
                      <td>{member.headline}</td>
                      <td>{member.scene}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )
            )}
          </Box>
        </div>

        {/* side column */}
        <div style={{ flex: "1 1 280px", minWidth: 250 }}>
          <Box title="People you should know" right={<Link to="/browse">more</Link>}>
            {recommendations === undefined ? (
              <Loading what="members" />
            ) : recommendations.suggested.length === 0 ? (
              <Empty>No other members yet.</Empty>
            ) : (
              <div>
                {recommendations.suggested.slice(0, 5).map((member) => (
                  <div
                    key={member._id}
                    style={{ display: "flex", gap: 6, padding: "3px 0" }}
                  >
                    <Avatar name={member.displayName} url={member.avatarUrl} size={36} />
                    <div>
                      <Link to={`/profile/${member.handle}`}>{member.displayName}</Link>
                      <div className="retro-meta">{member.headline}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Box>

          <Box title="Layout gallery" right={<Link to="/themes">all layouts</Link>}>
            {themes === undefined ? (
              <Loading what="layouts" />
            ) : featuredLayouts.length === 0 ? (
              <Empty>
                No layouts published yet.{" "}
                <Link to="/editor">Make the first one</Link>.
              </Empty>
            ) : (
              <div style={{ display: "grid", gap: 6, gridTemplateColumns: "minmax(0, 1fr)" }}>
                {/* one explicit, shrinkable column: a wide preview can never
                    widen this sidebar or push the homepage off screen */}
                {featuredLayouts.map((theme) => {
                  const settings = normalizeSettings(theme.preview as never);
                  // the preview shows the layout's own face and song, so the
                  // card is what installing it actually looks like. Without
                  // this it painted the anonymous sample profile instead.
                  const sample = {
                    ...SAMPLE_DATA,
                    avatarUrl: theme.assets?.avatarUrl || "",
                    songTitle: theme.assets?.song?.title || SAMPLE_DATA.songTitle,
                    songArtist: theme.assets?.song?.artist || SAMPLE_DATA.songArtist,
                  };
                  return (
                    <div key={theme._id} style={{ minWidth: 0 }}>
                      <ThemeFrame
                        settings={settings}
                        css={buildThemeCss(settings)}
                        data={sample}
                        height={120}
                        frameHeight={760}
                      />
                      <div style={{ marginTop: 2 }}>
                        <Link to={`/themes/${theme._id}`}>{theme.name}</Link>
                        <div className="retro-meta">
                          by {theme.owner?.displayName ?? theme.curator ?? "a member"}{" "}
                          · {theme.installCount} uses
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Box>

          <Box title="Groups" right={<Link to="/groups">all groups</Link>}>
            {groups === undefined ? (
              <Loading what="groups" />
            ) : groups.length === 0 ? (
              <Empty>No groups yet.</Empty>
            ) : (
              <div>
                {groups.slice(0, 5).map((group) => (
                  <div key={group._id} style={{ padding: "2px 0" }}>
                    <Link to={`/groups/${group._id}`}>{group.name}</Link>
                    <div className="retro-meta">
                      {group.memberCount} members · {group.tagline}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Box>

          <Box title="Upcoming events" right={<Link to="/events">calendar</Link>}>
            {events === undefined ? (
              <Loading what="events" />
            ) : events.length === 0 ? (
              <Empty>Nothing on the calendar.</Empty>
            ) : (
              <div>
                {events.slice(0, 4).map((event) => (
                  <div key={event._id} style={{ padding: "2px 0" }}>
                    <b>{event.title}</b>
                    <div className="retro-meta">
                      {formatDateTime(event.startsAt)} · {event.location}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Box>
        </div>
      </div>
    </div>
  );
}
