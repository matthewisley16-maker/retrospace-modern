import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  Avatar,
  Box,
  Btn,
  BtnLink,
  Empty,
  Field,
  Loading,
  Notice,
  TextArea,
  TextInput,
} from "@/components/retro";
import { timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Link, useParams } from "react-router";

export default function Group() {
  const { groupId = "" } = useParams();
  const session = useSession();
  const data = useQuery(api.content.group, {
    groupId: groupId as Id<"groups">,
  });
  const toggle = useMutation(api.content.toggleGroupMembership);
  const addPost = useMutation(api.content.addGroupPost);
  const { busy, error, ok, run } = useSubmit();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  if (data === undefined) return <Loading what="group" />;
  if (data === null) {
    return (
      <Box title="Group not found">
        <p style={{ marginTop: 0 }}>That group has been deleted.</p>
        <BtnLink to="/groups" small>
          Back to groups
        </BtnLink>
      </Box>
    );
  }

  const group = data.group;

  return (
    <div>
      <Box
        title={group.name}
        right={
          <span style={{ fontWeight: "normal", fontSize: 10 }}>
            {group.category} · {group.memberCount} member
            {group.memberCount === 1 ? "" : "s"}
          </span>
        }
      >
        <p style={{ marginTop: 0 }}>{group.tagline}</p>
        {group.description ? (
          <div style={{ whiteSpace: "pre-wrap", marginBottom: 6 }}>
            {group.description}
          </div>
        ) : null}
        <div className="retro-meta" style={{ marginBottom: 6 }}>
          Started {timeAgo(group.createdAt)} by{" "}
          {data.owner ? (
            <Link to={`/profile/${data.owner.handle}`}>{data.owner.displayName}</Link>
          ) : (
            "a deleted member"
          )}
        </div>
        {session.profile ? (
          <Btn
            small
            variant={data.isMember ? "default" : "primary"}
            disabled={busy || data.isOwner}
            onClick={() =>
              run(async () => {
                const result = await toggle({ groupId: group._id });
                return result.joined ? "joined" : "left";
              }, undefined)
            }
          >
            {data.isOwner
              ? "You own this group"
              : data.isMember
                ? "Leave group"
                : "Join group"}
          </Btn>
        ) : (
          <p className="retro-meta" style={{ marginBottom: 0 }}>
            <Link to="/login">Log in</Link> to join and post.
          </p>
        )}
        {error ? <Notice>{error}</Notice> : null}
        {ok ? <Notice kind="ok">{ok}</Notice> : null}
      </Box>

      <Box title={`Members (${data.members.length})`}>
        {data.members.length === 0 ? (
          <Empty>No members yet.</Empty>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {data.members.map((member) => (
              <div key={member._id} style={{ width: 62, textAlign: "center" }}>
                <Link to={`/profile/${member.handle}`}>
                  <Avatar name={member.displayName} url={member.avatarUrl} size={46} />
                </Link>
                <div style={{ fontSize: 10 }}>
                  <Link to={`/profile/${member.handle}`}>
                    {member.displayName.split(" ")[0]}
                  </Link>
                </div>
                <div className="retro-meta" style={{ fontSize: 9 }}>
                  {member.role}
                </div>
              </div>
            ))}
          </div>
        )}
      </Box>

      <Box title="Discussion board">
        {data.discussions.length === 0 ? (
          <Empty>No discussions yet. Start the first thread.</Empty>
        ) : (
          data.discussions.map((post) => (
            <div key={post._id} className="retro-forum-post">
              <div className="retro-forum-head">
                <b>{post.subject}</b>
                <span className="retro-meta">
                  {post.author ? (
                    <Link to={`/profile/${post.author.handle}`}>
                      {post.author.displayName}
                    </Link>
                  ) : (
                    "deleted member"
                  )}{" "}
                  · {timeAgo(post.createdAt)}
                </span>
              </div>
              <div className="retro-forum-body">{post.body}</div>
            </div>
          ))
        )}
      </Box>

      {session.profile && data.isMember ? (
        <Box title="Post to the board">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                await addPost({ groupId: group._id, subject, body });
                setSubject("");
                setBody("");
              }, "Posted to the board.");
            }}
          >
            <Field label="Subject">
              <TextInput
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                maxLength={120}
                required
                style={{ width: "100%" }}
              />
            </Field>
            <Field label="Message">
              <TextArea
                rows={5}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={4000}
                required
              />
            </Field>
            <Btn type="submit" variant="primary" disabled={busy}>
              Post thread
            </Btn>
          </form>
        </Box>
      ) : session.profile ? (
        <Box title="Want to post?">
          <p style={{ marginTop: 0 }} className="retro-meta">
            Join the group first — that keeps the board readable.
          </p>
        </Box>
      ) : null}
    </div>
  );
}
