import { api } from "@/convex/_generated/api";
import { Box, BtnLink, Avatar, Empty, Loading, Select } from "@/components/retro";
import { SCENE_CHOICES, sceneLabel, timeAgo } from "@/lib/format";
import { useQuery } from "convex/react";
import { Link } from "react-router";
import { useState } from "react";

export default function Browse() {
  const [scene, setScene] = useState("all");
  const [sort, setSort] = useState("new");
  const members = useQuery(api.profiles.browse, { scene, sort });

  return (
    <div>
      <Box title="Browse members">
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "flex-end",
            flexWrap: "wrap",
            marginBottom: 6,
          }}
        >
          <label className="retro-label" style={{ margin: 0 }}>
            Scene
            <br />
            <Select value={scene} onChange={(event) => setScene(event.target.value)}>
              <option value="all">everyone</option>
              {SCENE_CHOICES.map((choice) => (
                <option key={choice} value={choice}>
                  {sceneLabel(choice)}
                </option>
              ))}
            </Select>
          </label>
          <label className="retro-label" style={{ margin: 0 }}>
            Sort by
            <br />
            <Select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="new">newest members</option>
              <option value="active">recently online</option>
              <option value="popular">most viewed</option>
            </Select>
          </label>
          <span className="retro-meta">
            {members ? `${members.length} member${members.length === 1 ? "" : "s"}` : "loading…"}
          </span>
        </div>
        <p className="retro-meta" style={{ marginTop: 0 }}>
          Everyone here has their own layout. Click a name and see what they did
          with the place.
        </p>
      </Box>

      {members === undefined ? (
        <Loading what="members" />
      ) : members.length === 0 ? (
        <Box title="Nobody here">
          <Empty>
            No profiles match that filter yet. Try “everyone” or a different scene.
          </Empty>
        </Box>
      ) : (
        <div className="retro-grid-3">
          {members.map((member) => (
            <div key={member._id} className="retro-box">
              <div className="retro-box-title">
                <span>{sceneLabel(member.scene)}</span>
                <span style={{ fontWeight: "normal", fontSize: 10 }}>
                  {member.isDemo ? "founding member" : "member"}
                </span>
              </div>
              <div className="retro-box-body">
                <div style={{ display: "flex", gap: 7 }}>
                  <Link to={`/profile/${member.handle}`}>
                    <Avatar name={member.displayName} url={member.avatarUrl} size={62} />
                  </Link>
                  <div style={{ minWidth: 0 }}>
                    <div>
                      <Link to={`/profile/${member.handle}`}>
                        <b>{member.displayName}</b>
                      </Link>
                    </div>
                    <div className="retro-meta">@{member.handle}</div>
                    <div className="retro-meta">
                      {member.moodEmoticon} {member.headline}
                    </div>
                    {member.location ? (
                      <div className="retro-meta">{member.location}</div>
                    ) : null}
                  </div>
                </div>
                <div
                  style={{
                    marginTop: 5,
                    display: "flex",
                    gap: 4,
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                  }}
                >
                  <span className="retro-meta">
                    {member.profileViews.toLocaleString()} views · active{" "}
                    {timeAgo(member.lastActiveAt)}
                  </span>
                  <BtnLink to={`/profile/${member.handle}`} small variant="primary">
                    View page
                  </BtnLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Box title="Looking for something else?">
        <p style={{ marginTop: 0 }}>
          Browse the <Link to="/themes">layout gallery</Link> for a new look, or
          search by interest from the <Link to="/search">search page</Link>.
        </p>
      </Box>
    </div>
  );
}
