import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Box, Btn, BtnLink, Empty, Loading, Notice } from "@/components/retro";
import { formatDateTime, timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { Link } from "react-router";

/**
 * Admin panel. Everything here is gated by the server-side admin email list
 * (convex/lib/admins.ts): a signed-out visitor, an ordinary member or anyone
 * who guesses the URL gets the "admins only" box and no data at all.
 */
export default function Admin() {
  const { isAdmin, adminEmail } = useSession();
  const overview = useQuery(api.admin.overview, isAdmin ? {} : "skip");
  const resolve = useMutation(api.admin.setReportResolved);
  const { busy, error, ok, run } = useSubmit();

  if (!isAdmin) {
    return (
      <Box title="Admin panel">
        <p style={{ marginTop: 0 }}>
          This page is only for the people who run RetroSpace. If you are one of
          them, sign in with the address that was added to the admin list.
        </p>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to="/login?returnTo=/admin" small>
            Log in
          </BtnLink>
          <BtnLink to="/" small>
            Home
          </BtnLink>
        </div>
      </Box>
    );
  }

  if (overview === undefined) return <Loading what="the admin panel" />;

  const { counts, newestMembers, newestThemes, openReports } = overview;
  const figure = (row: { total: number; capped: boolean }) =>
    `${row.total.toLocaleString()}${row.capped ? "+" : ""}`;

  return (
    <div>
      <div className="retro-page-head">
        <div>
          <h1>Admin panel</h1>
          <p className="retro-meta" style={{ margin: 0 }}>
            Signed in as {adminEmail ?? "an admin"} · everything below is
            invisible to members
          </p>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to="/moderation" small>
            Community queue
          </BtnLink>
          <BtnLink to="/themes" small>
            Gallery
          </BtnLink>
          <BtnLink to="/settings" small>
            Settings
          </BtnLink>
        </div>
      </div>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      <Notice kind="info">
        Admins are the three addresses listed in the server's admin file. Member
        emails and reports are shown here and nowhere else.
      </Notice>

      <Box title="At a glance">
        <table className="retro-table">
          <tbody>
            <tr>
              <th style={{ textAlign: "left" }}>Members</th>
              <td>{figure(counts.members)}</td>
              <th style={{ textAlign: "left" }}>Layouts</th>
              <td>{figure(counts.layouts)}</td>
            </tr>
            <tr>
              <th style={{ textAlign: "left" }}>Comments</th>
              <td>{figure(counts.comments)}</td>
              <th style={{ textAlign: "left" }}>Testimonials</th>
              <td>{figure(counts.testimonials)}</td>
            </tr>
            <tr>
              <th style={{ textAlign: "left" }}>Private messages</th>
              <td>{figure(counts.messages)}</td>
              <th style={{ textAlign: "left" }}>Bulletins</th>
              <td>{figure(counts.bulletins)}</td>
            </tr>
            <tr>
              <th style={{ textAlign: "left" }}>Blog posts</th>
              <td>{figure(counts.blogPosts)}</td>
              <th style={{ textAlign: "left" }}>Groups</th>
              <td>{figure(counts.groups)}</td>
            </tr>
            <tr>
              <th style={{ textAlign: "left" }}>Events</th>
              <td>{figure(counts.events)}</td>
              <th style={{ textAlign: "left" }}>Open reports</th>
              <td>
                <b>{counts.openReports}</b> · {counts.resolvedReports} resolved
              </td>
            </tr>
          </tbody>
        </table>
        <p className="retro-meta" style={{ marginBottom: 0 }}>
          Counts read the newest 500 rows, so a “+” means there are more than we
          counted. Nothing here is ever shown to members.
        </p>
      </Box>

      <Box title={`Reports waiting (${openReports.length})`}>
        {openReports.length === 0 ? (
          <Empty>Nothing waiting. The scene is behaving itself.</Empty>
        ) : (
          openReports.map((item) => (
            <div key={item._id} className="retro-forum-post">
              <div className="retro-forum-head">
                <b>
                  {item.targetKind} · {item.targetId.slice(0, 14)}…
                </b>
                <span className="retro-meta">{formatDateTime(item.createdAt)}</span>
              </div>
              <div className="retro-forum-body">
                <div style={{ marginBottom: 4 }}>{item.reason}</div>
                <div className="retro-meta" style={{ marginBottom: 4 }}>
                  reported by{" "}
                  {item.reporter ? (
                    <Link to={`/profile/${item.reporter.handle}`}>
                      {item.reporter.displayName}
                    </Link>
                  ) : (
                    "a deleted member"
                  )}
                </div>
                <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                  {item.targetKind === "theme" ? (
                    <BtnLink to={`/themes/${item.targetId}`} small>
                      open layout
                    </BtnLink>
                  ) : null}
                  {item.targetKind === "profile" ? (
                    <BtnLink to={`/profile/${item.targetId}`} small>
                      open profile
                    </BtnLink>
                  ) : null}
                  <Btn
                    small
                    variant="primary"
                    disabled={busy}
                    onClick={() =>
                      run(
                        () =>
                          resolve({
                            reportId: item._id as Id<"reports">,
                            resolved: true,
                          }),
                        "Report closed from the admin panel.",
                      )
                    }
                  >
                    close report
                  </Btn>
                </div>
              </div>
            </div>
          ))
        )}
      </Box>

      <Box title="Newest members">
        {newestMembers.length === 0 ? (
          <Empty>No members yet.</Empty>
        ) : (
          <table className="retro-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th style={{ width: 110 }}>Joined</th>
                <th style={{ width: 110 }}>Last seen</th>
                <th style={{ width: 70 }}>Views</th>
              </tr>
            </thead>
            <tbody>
              {newestMembers.map((member) => (
                <tr key={member._id}>
                  <td>
                    <Link to={`/profile/${member.handle}`}>{member.displayName}</Link>
                    <span className="retro-meta"> @{member.handle}</span>
                  </td>
                  <td className="retro-meta">{member.email ?? "—"}</td>
                  <td className="retro-meta">{formatDateTime(member.createdAt)}</td>
                  <td className="retro-meta">{timeAgo(member.lastActiveAt)}</td>
                  <td className="retro-meta">
                    {member.profileViews.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Box>

      <Box title="Newest layouts">
        {newestThemes.length === 0 ? (
          <Empty>No layouts in the gallery yet.</Empty>
        ) : (
          <table className="retro-table">
            <thead>
              <tr>
                <th>Layout</th>
                <th style={{ width: 110 }}>Category</th>
                <th style={{ width: 90 }}>Installs</th>
                <th style={{ width: 110 }}>Updated</th>
              </tr>
            </thead>
            <tbody>
              {newestThemes.map((theme) => (
                <tr key={theme._id}>
                  <td>
                    <Link to={`/themes/${theme._id}`}>{theme.name}</Link>
                    {theme.published ? null : (
                      <span className="retro-meta"> · draft</span>
                    )}
                  </td>
                  <td className="retro-meta">{theme.category}</td>
                  <td className="retro-meta">{theme.installs.toLocaleString()}</td>
                  <td className="retro-meta">{formatDateTime(theme.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Box>
    </div>
  );
}
