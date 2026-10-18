import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  Avatar,
  Box,
  Btn,
  BtnLink,
  Empty,
  Notice,
  Loading,
  Tabs,
} from "@/components/retro";
import { timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

type FriendRow = {
  profile: {
    _id: Id<"profiles">;
    handle: string;
    displayName: string;
    avatarUrl?: string;
    moodEmoticon?: string;
    headline: string;
  };
  rank: number | null;
  since: number;
};

export default function Friends() {
  const session = useSession();
  const [params] = useSearchParams();
  const tab = params.get("tab") ?? "friends";

  const requests = useQuery(api.friends.requests);
  const data = useQuery(api.friends.list, {});
  const discovery = useQuery(api.friends.discovery);
  const activity = useQuery(api.friends.activity);

  const respond = useMutation(api.friends.respond);
  const sendRequest = useMutation(api.friends.send);
  const removeFriend = useMutation(api.friends.removeFriend);
  const setTop8 = useMutation(api.friends.setTop8);
  const { busy, error, ok, run } = useSubmit();

  const friends = useMemo(
    () => (data?.friends ?? []) as FriendRow[],
    [data],
  );
  // null means "follow the saved Top 8 order from the server"; an array is a
  // local reordering that has not been saved yet.
  const [override, setOverride] = useState<string[] | null>(null);
  const [dirty, setDirty] = useState(false);

  const ordered = useMemo(() => {
    const sorted = [...friends].sort(
      (a, b) => (a.rank ?? 99) - (b.rank ?? 99) || a.since - b.since,
    );
    const byId = new Map(friends.map((row) => [String(row.profile._id), row]));
    const ids = override ?? sorted.map((row) => String(row.profile._id));
    return ids.map((id) => byId.get(id)).filter(Boolean) as FriendRow[];
  }, [friends, override]);

  if (!session.profile) {
    return (
      <Box title="Friends">
        <p style={{ marginTop: 0 }}>
          <Link to="/login">Log in</Link> to see your friends, requests and Top 8.
        </p>
      </Box>
    );
  }

  const pinned = ordered.slice(0, 8);

  function move(id: string, direction: -1 | 1) {
    setDirty(true);
    setOverride((current) => {
      const base = current ?? ordered.map((row) => String(row.profile._id));
      const index = base.indexOf(id);
      const next = index + direction;
      if (index < 0 || next < 0 || next >= base.length) return current;
      const copy = [...base];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
  }

  function saveTop8() {
    void run(async () => {
      await setTop8({
        profileIds: pinned.map((row) => row.profile._id).slice(0, 8),
      });
      setDirty(false);
      setOverride(null);
    }, "Your Top 8 is saved and live on your profile.");
  }

  return (
    <div>
      <Tabs
        active={tab}
        items={[
          {
            to: "/friends",
            label: "My friends",
            badge: friends.length,
          },
          {
            to: "/friends?tab=requests",
            label: "Requests",
            badge: requests?.incoming.length,
          },
          { to: "/friends?tab=find", label: "Find people" },
        ]}
      />

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      {tab === "friends" ? (
        <>
          <Box
            title={`My Top 8 (${pinned.length}/8)`}
            right={
              <span style={{ fontWeight: "normal", fontSize: 10 }}>
                first eight in the list below
              </span>
            }
          >
            <div className="retro-top8-preview">
              {Array.from({ length: 8 }).map((_, index) => {
                const row = pinned[index];
                return (
                  <div key={index} className="retro-top8-slot">
                    {row ? (
                      <>
                        <Avatar
                          name={row.profile.displayName}
                          url={row.profile.avatarUrl}
                          size={54}
                        />
                        <div style={{ fontSize: 10, textAlign: "center" }}>
                          {row.profile.displayName.split(" ")[0]}
                        </div>
                      </>
                    ) : (
                      <div className="retro-top8-empty">empty</div>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 6, display: "flex", gap: 4, flexWrap: "wrap" }}>
              <Btn
                small
                variant="primary"
                disabled={busy || !dirty}
                onClick={saveTop8}
              >
                {busy ? "Saving…" : dirty ? "Save my Top 8" : "Saved"}
              </Btn>
              <BtnLink to={`/profile/${session.profile.handle}`} small>
                See it on my profile
              </BtnLink>
              <span className="retro-meta">
                Move people up or down with the arrows. Nobody is notified.
              </span>
            </div>
          </Box>

          <Box title={`Friends (${friends.length})`}>
            {data === undefined ? (
              <Loading what="friends" />
            ) : friends.length === 0 ? (
              <Empty>
                No friends yet. Check <Link to="/friends?tab=requests">requests</Link>{" "}
                or <Link to="/friends?tab=find">find people who share your interests</Link>.
              </Empty>
            ) : (
              <table className="retro-table">
                <thead>
                  <tr>
                    <th style={{ width: 34 }}>#</th>
                    <th style={{ width: 44 }}>Pic</th>
                    <th>Member</th>
                    <th>Mood</th>
                    <th style={{ width: 80 }}>Friends since</th>
                    <th style={{ width: 150 }}>Top 8</th>
                  </tr>
                </thead>
                <tbody>
                  {ordered.map((row, index) => (
                    <tr key={row.profile._id}>
                      <td>{index + 1}</td>
                      <td>
                        <Link to={`/profile/${row.profile.handle}`}>
                          <Avatar
                            name={row.profile.displayName}
                            url={row.profile.avatarUrl}
                            size={32}
                          />
                        </Link>
                      </td>
                      <td>
                        <Link to={`/profile/${row.profile.handle}`}>
                          <b>{row.profile.displayName}</b>
                        </Link>
                        <div className="retro-meta">@{row.profile.handle}</div>
                      </td>
                      <td className="retro-meta">
                        {row.profile.moodEmoticon} {row.profile.headline}
                      </td>
                      <td className="retro-meta">{timeAgo(row.since)}</td>
                      <td>
                        <div style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                          <Btn
                            small
                            onClick={() => move(String(row.profile._id), -1)}
                            disabled={index === 0}
                            aria-label="Move up"
                          >
                            ↑
                          </Btn>
                          <Btn
                            small
                            onClick={() => move(String(row.profile._id), 1)}
                            disabled={index === ordered.length - 1}
                            aria-label="Move down"
                          >
                            ↓
                          </Btn>
                          {index < 8 ? (
                            <span className="retro-meta" style={{ alignSelf: "center" }}>
                              in Top 8
                            </span>
                          ) : null}
                          <Btn
                            small
                            disabled={busy}
                            onClick={() =>
                              run(
                                () =>
                                  removeFriend({ profileId: row.profile._id }),
                                "Friend removed.",
                              )
                            }
                          >
                            remove
                          </Btn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>
        </>
      ) : null}

      {tab === "requests" ? (
        <>
          <Box title="Friend requests waiting for you">
            {requests === undefined ? (
              <Loading what="requests" />
            ) : requests.incoming.length === 0 ? (
              <Empty>No pending requests. Enjoy the quiet.</Empty>
            ) : (
              requests.incoming.map((row) => (
                <div key={row.rowId} className="ms-comment" style={{ border: 0 }}>
                  <Avatar
                    name={row.profile.displayName}
                    url={row.profile.avatarUrl}
                    size={42}
                  />
                  <div style={{ flex: 1 }}>
                    <Link to={`/profile/${row.profile.handle}`}>
                      <b>{row.profile.displayName}</b>
                    </Link>{" "}
                    <span className="retro-meta">{timeAgo(row.createdAt)}</span>
                    <div className="retro-meta">
                      {row.profile.moodEmoticon} {row.profile.headline}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 3 }}>
                    <Btn
                      small
                      variant="primary"
                      disabled={busy}
                      onClick={() =>
                        run(
                          () => respond({ profileId: row.profile._id, accept: true }),
                          "You have a new friend.",
                        )
                      }
                    >
                      Accept
                    </Btn>
                    <Btn
                      small
                      disabled={busy}
                      onClick={() =>
                        run(
                          () => respond({ profileId: row.profile._id, accept: false }),
                          "Request declined.",
                        )
                      }
                    >
                      Decline
                    </Btn>
                  </div>
                </div>
              ))
            )}
          </Box>

          <Box title="Requests you sent">
            {requests === undefined ? null : requests.outgoing.length === 0 ? (
              <Empty>You haven't sent any requests.</Empty>
            ) : (
              requests.outgoing.map((row) => (
                <div key={row.rowId} style={{ padding: "3px 0" }}>
                  <Avatar
                    name={row.profile.displayName}
                    url={row.profile.avatarUrl}
                    size={26}
                  />{" "}
                  <Link to={`/profile/${row.profile.handle}`}>
                    {row.profile.displayName}
                  </Link>{" "}
                  <span className="retro-meta">· waiting since {timeAgo(row.createdAt)}</span>
                </div>
              ))
            )}
          </Box>
        </>
      ) : null}

      {tab === "find" ? (
        <>
          <Box title="People who share your interests">
            {discovery === undefined ? (
              <Loading what="people" />
            ) : discovery.length === 0 ? (
              <Empty>
                Nothing to suggest yet — add some interests in{" "}
                <Link to="/settings">your details</Link> and check back.
              </Empty>
            ) : (
              discovery.map((person) => (
                <div
                  key={person._id}
                  style={{
                    display: "flex",
                    gap: 6,
                    alignItems: "center",
                    padding: "4px 0",
                    borderBottom: "1px dotted var(--site-border, #cccccc)",
                  }}
                >
                  <Avatar name={person.displayName} url={person.avatarUrl} size={34} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link to={`/profile/${person.handle}`}>
                      <b>{person.displayName}</b>
                    </Link>
                    <div className="retro-meta">
                      {person.scene} · {person.headline}
                    </div>
                  </div>
                  <Btn
                    small
                    variant="primary"
                    disabled={busy}
                    onClick={() =>
                      run(
                        () => sendRequest({ profileId: person._id }),
                        `Request sent to ${person.displayName}.`,
                      )
                    }
                  >
                    Add friend
                  </Btn>
                </div>
              ))
            )}
          </Box>

          <Box title="Friend activity">
            {activity === undefined ? (
              <Loading what="activity" />
            ) : activity.length === 0 ? (
              <Empty>Your friends have been quiet. Suspiciously quiet.</Empty>
            ) : (
              activity.map((item, index) => (
                <div key={index} style={{ padding: "3px 0", fontSize: 10 }}>
                  <Avatar name={item.who} url={item.avatarUrl} size={20} />{" "}
                  <Link to={item.href}>{item.text}</Link>{" "}
                  <span className="retro-meta">· {timeAgo(item.createdAt)}</span>
                </div>
              ))
            )}
          </Box>

          <Box title="Need more people?">
            <p style={{ marginTop: 0 }}>
              <Link to="/browse">Browse all members</Link> or{" "}
              <Link to="/search">search by interest</Link>.
            </p>
          </Box>
        </>
      ) : null}
    </div>
  );
}
