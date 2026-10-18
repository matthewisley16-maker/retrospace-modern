import { api } from "@/convex/_generated/api";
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
import { Link } from "react-router";

export default function Blogs() {
  const session = useSession();
  const posts = useQuery(api.content.blogs, {});
  const addBlogPost = useMutation(api.content.addBlogPost);
  const removeBlogPost = useMutation(api.content.removeBlogPost);
  const { busy, error, ok, run } = useSubmit();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState("general");
  const [writing, setWriting] = useState(false);

  return (
    <div>
      <Box
        title="Blogs"
        right={
          session.profile ? (
            <button
              type="button"
              className="retro-linkish"
              style={{ fontSize: 10 }}
              onClick={() => setWriting((value) => !value)}
            >
              {writing ? "close the editor" : "write a new entry"}
            </button>
          ) : undefined
        }
      >
        <p style={{ marginTop: 0 }}>
          Long-form thoughts, show reviews, song meanings, and whatever else
          would have been a LiveJournal. Newest first.
        </p>
      </Box>

      {writing && session.profile ? (
        <Box title="New blog entry">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                await addBlogPost({ title, body, mood });
                setTitle("");
                setBody("");
                setWriting(false);
              }, "Blog entry published.");
            }}
          >
            <Field label="Title">
              <TextInput
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                required
                style={{ width: "100%" }}
              />
            </Field>
            <Field label="Mood" hint="just for the header line">
              <TextInput
                value={mood}
                onChange={(event) => setMood(event.target.value)}
                maxLength={24}
                style={{ width: 200 }}
              />
            </Field>
            <Field label="Entry">
              <TextArea
                rows={10}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={12000}
                required
              />
            </Field>
            <Btn type="submit" variant="primary" disabled={busy}>
              {busy ? "Publishing…" : "Publish entry"}
            </Btn>
          </form>
          {error ? <Notice>{error}</Notice> : null}
        </Box>
      ) : null}

      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      {posts === undefined ? (
        <Loading what="blogs" />
      ) : posts.length === 0 ? (
        <Box title="Nothing here yet">
          <Empty>
            No blog entries yet.{" "}
            {session.profile ? (
              <button
                type="button"
                className="retro-linkish"
                onClick={() => setWriting(true)}
              >
                Write the first one
              </button>
            ) : (
              <Link to="/login">Log in to write one</Link>
            )}
            .
          </Empty>
        </Box>
      ) : (
        posts.map((post) => (
          <div key={post._id} className="retro-box" style={{ marginBottom: 8 }}>
            <div className="retro-box-title">
              <span>
                <Link to={`/blogs/${post._id}`} style={{ color: "inherit" }}>
                  {post.title}
                </Link>
              </span>
              <span style={{ fontWeight: "normal", fontSize: 10 }}>
                {post.mood} · {timeAgo(post.createdAt)}
              </span>
            </div>
            <div className="retro-box-body">
              <div style={{ display: "flex", gap: 6, marginBottom: 5 }}>
                <Avatar
                  name={post.author?.displayName ?? "unknown"}
                  url={post.author?.avatarUrl}
                  size={34}
                />
                <div>
                  {post.author ? (
                    <Link to={`/profile/${post.author.handle}`}>
                      <b>{post.author.displayName}</b>
                    </Link>
                  ) : (
                    <b>a deleted member</b>
                  )}
                  <div className="retro-meta">
                    {post.author?.scene} · {post.commentCount} comment
                    {post.commentCount === 1 ? "" : "s"}
                  </div>
                </div>
              </div>
              <div
                style={{
                  maxHeight: 96,
                  overflow: "hidden",
                  whiteSpace: "pre-wrap",
                  marginBottom: 5,
                }}
              >
                {post.body.length > 360 ? `${post.body.slice(0, 360)}…` : post.body}
              </div>
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                <BtnLink to={`/blogs/${post._id}`} small variant="primary">
                  Read entry
                </BtnLink>
                {session.profile?._id === post.author?._id ? (
                  <Btn
                    small
                    disabled={busy}
                    onClick={() =>
                      run(
                        () => removeBlogPost({ postId: post._id }),
                        "Blog entry deleted.",
                      )
                    }
                  >
                    delete
                  </Btn>
                ) : null}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
