import { api } from "@/convex/_generated/api";
import {
  Box,
  Btn,
  BtnLink,
  Empty,
  Loading,
  Notice,
} from "@/components/retro";
import { formatDateTime } from "@/lib/format";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { Link } from "react-router";

/**
 * Community moderation. Reports about profiles, layouts, comments, messages
 * and bulletins land here; any signed-in member can review and close one.
 */
export default function Moderation() {
  const queue = useQuery(api.interactions.moderationQueue);
  const resolve = useMutation(api.interactions.resolveReport);
  const { busy, error, ok, run } = useSubmit();

  if (queue === undefined) return <Loading what="the report queue" />;

  if (!queue.allowed) {
    return (
      <Box title="Moderation queue">
        <p style={{ marginTop: 0 }}>
          <Link to="/login?returnTo=/moderation">Log in</Link> to review reports.
        </p>
      </Box>
    );
  }

  const open = queue.items.filter((item) => !item.resolved);
  const closed = queue.items.filter((item) => item.resolved);

  return (
    <div>
      <div className="retro-page-head">
        <div>
          <h1>Moderation queue</h1>
          <p className="retro-meta" style={{ margin: 0 }}>
            {open.length} open · {closed.length} resolved · community-reviewed
          </p>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to="/themes" small>
            Gallery
          </BtnLink>
          <BtnLink to="/settings" small>
            Settings
          </BtnLink>
        </div>
      </div>

      <Notice kind="info">
        Reports are reviewed by signed-in members of this community, not a
        central team. Breaking the house rules can get a profile or layout
        removed. Never post private information in a report.
      </Notice>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      <Box title={`Open reports (${open.length})`}>
        {open.length === 0 ? (
          <Empty>Nothing waiting. The scene is behaving itself.</Empty>
        ) : (
          open.map((item) => (
            <div key={item._id} className="retro-forum-post">
              <div className="retro-forum-head">
                <b>
                  {item.targetKind} · {item.targetId.slice(0, 14)}…
                </b>
                <span className="retro-meta">
                  {formatDateTime(item.createdAt)}
                </span>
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
                  {item.targetKind === "bulletin" ? (
                    <BtnLink to="/bulletins" small>
                      open bulletins
                    </BtnLink>
                  ) : null}
                  <Btn
                    small
                    variant="primary"
                    disabled={busy}
                    onClick={() =>
                      run(
                        () => resolve({ reportId: item._id, resolved: true }),
                        "Report marked resolved.",
                      )
                    }
                  >
                    mark resolved
                  </Btn>
                </div>
              </div>
            </div>
          ))
        )}
      </Box>

      <Box title={`Resolved (${closed.length})`}>
        {closed.length === 0 ? (
          <Empty>No closed reports yet.</Empty>
        ) : (
          <table className="retro-table">
            <thead>
              <tr>
                <th>Kind</th>
                <th>Reason</th>
                <th style={{ width: 140 }}>Reported</th>
                <th style={{ width: 100 }} />
              </tr>
            </thead>
            <tbody>
              {closed.map((item) => (
                <tr key={item._id}>
                  <td>{item.targetKind}</td>
                  <td>{item.reason}</td>
                  <td className="retro-meta">{formatDateTime(item.createdAt)}</td>
                  <td>
                    <Btn
                      small
                      disabled={busy}
                      onClick={() =>
                        run(
                          () => resolve({ reportId: item._id, resolved: false }),
                          "Report reopened.",
                        )
                      }
                    >
                      reopen
                    </Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Box>
    </div>
  );
}
