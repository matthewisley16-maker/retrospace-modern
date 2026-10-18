import { api } from "@/convex/_generated/api";
import {
  Avatar,
  Box,
  Btn,
  Empty,
  Field,
  Loading,
  Notice,
  Select,
  TextArea,
  TextInput,
} from "@/components/retro";
import { timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Link } from "react-router";

const MOODS = ["general", "music", "scene news", "lost & found", "events"];

export default function Bulletins() {
  const session = useSession();
  const bulletins = useQuery(api.interactions.bulletins, {});
  const addBulletin = useMutation(api.interactions.addBulletin);
  const removeBulletin = useMutation(api.interactions.removeBulletin);
  const { busy, error, ok, run } = useSubmit();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState("general");
  const [visibility, setVisibility] = useState<"public" | "friends">("public");
  const [filter, setFilter] = useState("all");

  const shown = (bulletins ?? []).filter(
    (bulletin) => filter === "all" || bulletin.mood === filter,
  );

  return (
    <div>
      <Box title="Bulletins">
        <p style={{ marginTop: 0 }}>
          Bulletins are the old-school group blast: one post, every friend gets
          it in their feed. Keep it short, keep it scene.
        </p>
        <label className="retro-label" style={{ margin: 0 }}>
          Filter by board
          <br />
          <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">all bulletins</option>
            {MOODS.map((choice) => (
              <option key={choice} value={choice}>
                {choice}
              </option>
            ))}
          </Select>
        </label>
      </Box>

      {session.profile ? (
        <Box title="Post a bulletin">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                await addBulletin({ title, body, mood, visibility });
                setTitle("");
                setBody("");
              }, "Bulletin posted to all your friends.");
            }}
          >
            <Field label="Title">
              <TextInput
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={90}
                required
                style={{ width: "100%" }}
              />
            </Field>
            <Field label="Board">
              <Select value={mood} onChange={(event) => setMood(event.target.value)}>
                {MOODS.map((choice) => (
                  <option key={choice} value={choice}>
                    {choice}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Who can see it?"
              hint="friends-only posts stay off the public board"
            >
              <Select
                value={visibility}
                onChange={(event) =>
                  setVisibility(event.target.value === "friends" ? "friends" : "public")
                }
              >
                <option value="public">everyone</option>
                <option value="friends">friends only</option>
              </Select>
            </Field>
            <Field label="Body">
              <TextArea
                rows={4}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={2000}
                required
              />
            </Field>
            <Btn type="submit" variant="primary" disabled={busy}>
              {busy ? "Posting…" : "Post bulletin"}
            </Btn>
          </form>
          {error ? <Notice>{error}</Notice> : null}
          {ok ? <Notice kind="ok">{ok}</Notice> : null}
        </Box>
      ) : (
        <Box title="Post a bulletin">
          <p style={{ marginTop: 0 }}>
            <Link to="/login">Log in</Link> or <Link to="/signup">sign up</Link> to
            post bulletins to your friends.
          </p>
        </Box>
      )}

      {bulletins === undefined ? (
        <Loading what="bulletins" />
      ) : shown.length === 0 ? (
        <Box title="Bulletins">
          <Empty>No bulletins on this board yet. Be the first.</Empty>
        </Box>
      ) : (
        shown.map((bulletin) => (
          <div key={bulletin._id} className="retro-box" style={{ marginBottom: 8 }}>
            <div className="retro-box-title">
              <span>{bulletin.title}</span>
              <span style={{ fontWeight: "normal", fontSize: 10 }}>
                {bulletin.visibility === "friends" ? "friends only" : bulletin.mood}{" "}
                · {timeAgo(bulletin.createdAt)}
              </span>
            </div>
            <div className="retro-box-body">
              <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
                <Avatar
                  name={bulletin.author?.displayName ?? "unknown"}
                  url={bulletin.author?.avatarUrl}
                  size={34}
                />
                <div>
                  {bulletin.author ? (
                    <Link to={`/profile/${bulletin.author.handle}`}>
                      <b>{bulletin.author.displayName}</b>
                    </Link>
                  ) : (
                    <b>a deleted member</b>
                  )}
                  <div className="retro-meta">
                    {bulletin.author?.moodEmoticon} {bulletin.author?.headline}
                  </div>
                </div>
              </div>
              <div style={{ whiteSpace: "pre-wrap" }}>{bulletin.body}</div>
              {session.profile?._id === bulletin.author?._id ? (
                <div style={{ marginTop: 4 }}>
                  <Btn
                    small
                    disabled={busy}
                    onClick={() =>
                      run(
                        () => removeBulletin({ bulletinId: bulletin._id }),
                        "Bulletin deleted.",
                      )
                    }
                  >
                    delete bulletin
                  </Btn>
                </div>
              ) : null}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
