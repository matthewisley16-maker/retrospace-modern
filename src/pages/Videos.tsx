import { api } from "@/convex/_generated/api";
import { Avatar, Box, BtnLink, Empty, Loading } from "@/components/retro";
import { timeAgo } from "@/lib/format";
import { useQuery } from "convex/react";
import { Link } from "react-router";

/**
 * The video section is deliberately honest: member video uploads need
 * transcoding and storage quotas, which this deployment does not have yet.
 * Everything that IS built links out from here.
 */
export default function Videos() {
  const members = useQuery(api.profiles.browse, { sort: "active" });
  const blogs = useQuery(api.content.blogs, { limit: 5 });

  return (
    <div>
      <Box title="Video">
        <div className="retro-subbox" style={{ marginBottom: 6 }}>
          <b>Video uploads are coming soon.</b>
          <div className="retro-meta">
            Hosting member videos needs transcoding, moderation and storage
            quotas, so this section is not faking it. Everything below is real
            and works today.
          </div>
        </div>
        <p style={{ marginTop: 0 }}>
          In the meantime, the classic way to share a video was to embed it in a
          blog entry. Write about a video you love and paste the link — that is
          exactly how people did it in 2007.
        </p>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to="/blogs" small variant="primary">
            Blog a video
          </BtnLink>
          <BtnLink to="/music" small>
            Profile music
          </BtnLink>
          <BtnLink to="/bulletins" small>
            Post a bulletin
          </BtnLink>
        </div>
      </Box>

      <Box title="Recent blog entries">
        {blogs === undefined ? (
          <Loading what="blogs" />
        ) : blogs.length === 0 ? (
          <Empty>No blog entries yet.</Empty>
        ) : (
          blogs.map((post) => (
            <div key={post._id} style={{ padding: "4px 0", borderBottom: "1px dotted var(--site-border, #cccccc)" }}>
              <Link to={`/blogs/${post._id}`}>
                <b>{post.title}</b>
              </Link>
              <div className="retro-meta">
                {post.author?.displayName ?? "deleted member"} · {timeAgo(post.createdAt)}
              </div>
            </div>
          ))
        )}
      </Box>

      <Box title="Members online recently">
        {members === undefined ? (
          <Loading what="members" />
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {members.slice(0, 12).map((member) => (
              <div key={member._id} style={{ width: 66, textAlign: "center" }}>
                <Link to={`/profile/${member.handle}`}>
                  <Avatar name={member.displayName} url={member.avatarUrl} size={48} />
                </Link>
                <div style={{ fontSize: 10 }}>
                  <Link to={`/profile/${member.handle}`}>
                    {member.displayName.split(" ")[0]}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Box>
    </div>
  );
}
