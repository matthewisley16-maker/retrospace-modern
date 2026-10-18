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
import { formatDateTime, timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

export default function BlogPost() {
  const { postId = "" } = useParams();
  const session = useSession();
  const navigate = useNavigate();
  const data = useQuery(api.content.blogPost, {
    postId: postId as Id<"blogPosts">,
  });
  const addComment = useMutation(api.content.addBlogComment);
  const removePost = useMutation(api.content.removeBlogPost);
  const { busy, error, ok, run } = useSubmit();
  const [body, setBody] = useState("");

  if (data === undefined) return <Loading what="blog entry" />;
  if (data === null) {
    return (
      <Box title="Entry not found">
        <p style={{ marginTop: 0 }}>That blog entry has been deleted or never existed.</p>
        <BtnLink to="/blogs" small>
          Back to blogs
        </BtnLink>
      </Box>
    );
  }

  const isAuthor = session.profile?._id === data.author?._id;

  return (
    <div>
      <Box
        title={data.post.title}
        right={
          <span style={{ fontWeight: "normal", fontSize: 10 }}>
            {data.post.mood} · {formatDateTime(data.post.createdAt)}
          </span>
        }
      >
        <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
          <Avatar
            name={data.author?.displayName ?? "unknown"}
            url={data.author?.avatarUrl}
            size={40}
          />
          <div>
            {data.author ? (
              <Link to={`/profile/${data.author.handle}`}>
                <b>{data.author.displayName}</b>
              </Link>
            ) : (
              <b>a deleted member</b>
            )}
            <div className="retro-meta">
              {data.author?.moodEmoticon} {data.author?.headline}
            </div>
          </div>
        </div>
        <div className="retro-blog-body" style={{ whiteSpace: "pre-wrap" }}>
          {data.post.body}
        </div>
        <div style={{ marginTop: 8, display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to="/blogs" small>
            All blogs
          </BtnLink>
          {isAuthor ? (
            <Btn
              small
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await removePost({ postId: data.post._id });
                  navigate("/blogs");
                }, "Entry deleted.")
              }
            >
              delete this entry
            </Btn>
          ) : null}
        </div>
      </Box>

      <Box title={`Comments (${data.comments.length})`}>
        {error ? <Notice>{error}</Notice> : null}
        {ok ? <Notice kind="ok">{ok}</Notice> : null}
        {session.profile ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                await addComment({ postId: data.post._id, body });
                setBody("");
              }, "Comment posted.");
            }}
            style={{ marginBottom: 8 }}
          >
            <TextArea
              rows={3}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={2000}
              placeholder="say something"
            />
            <div style={{ marginTop: 3 }}>
              <Btn type="submit" small variant="primary" disabled={busy}>
                Post comment
              </Btn>
            </div>
          </form>
        ) : (
          <p style={{ marginTop: 0 }} className="retro-meta">
            <Link to="/login">Log in</Link> to comment.
          </p>
        )}

        {data.comments.length === 0 ? (
          <Empty>No comments yet.</Empty>
        ) : (
          data.comments.map((comment) => (
            <div key={comment._id} className="ms-comment">
              <Avatar
                name={comment.author?.displayName ?? "unknown"}
                url={comment.author?.avatarUrl}
                size={30}
              />
              <div>
                {comment.author ? (
                  <Link to={`/profile/${comment.author.handle}`}>
                    <b>{comment.author.displayName}</b>
                  </Link>
                ) : (
                  <b>a deleted member</b>
                )}{" "}
                <span className="retro-meta">{timeAgo(comment.createdAt)}</span>
                <div style={{ whiteSpace: "pre-wrap" }}>{comment.body}</div>
              </div>
            </div>
          ))
        )}
      </Box>
    </div>
  );
}
