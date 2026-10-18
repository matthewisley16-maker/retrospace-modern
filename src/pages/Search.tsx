import { api } from "@/convex/_generated/api";
import {
  Avatar,
  Box,
  BtnLink,
  Empty,
  TextInput,
  Loading,
} from "@/components/retro";
import { sceneLabel } from "@/lib/format";
import { useQuery } from "convex/react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";

export default function Search() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("q") ?? "";
  const [term, setTerm] = useState(initial);
  const query = (params.get("q") ?? "").trim();
  const results = useQuery(api.profiles.search, { term: query });

  return (
    <div>
      <Box title="Search RetroSpace">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setParams(term.trim() ? { q: term.trim() } : {});
          }}
          style={{ display: "flex", gap: 4, flexWrap: "wrap" }}
        >
          <TextInput
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="name, username, city, band, interest…"
            style={{ width: 320, maxWidth: "100%" }}
          />
          <button type="submit" className="retro-btn retro-btn-primary">
            Search
          </button>
        </form>
        <p className="retro-meta" style={{ marginBottom: 0 }}>
          Try “emo”, “Seattle”, “Taking Back Sunday”, “photography” or someone's
          handle. Two characters minimum.
        </p>
      </Box>

      {query.length < 2 ? (
        <Box title="Results">
          <Empty>Type at least two characters to search.</Empty>
        </Box>
      ) : results === undefined ? (
        <Loading what="results" />
      ) : results.length === 0 ? (
        <Box title={`Results for “${query}”`}>
          <Empty>
            Nobody matched. Try a broader word, or{" "}
            <Link to="/browse">browse everyone</Link>.
          </Empty>
        </Box>
      ) : (
        <Box title={`Results for “${query}” (${results.length})`}>
          <table className="retro-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>Pic</th>
                <th>Member</th>
                <th>Mood</th>
                <th>Scene</th>
                <th>Location</th>
                <th style={{ width: 60 }}>Views</th>
              </tr>
            </thead>
            <tbody>
              {results.map((member) => (
                <tr key={member._id}>
                  <td>
                    <Link to={`/profile/${member.handle}`}>
                      <Avatar name={member.displayName} url={member.avatarUrl} size={34} />
                    </Link>
                  </td>
                  <td>
                    <Link to={`/profile/${member.handle}`}>
                      <b>{member.displayName}</b>
                    </Link>
                    <div className="retro-meta">@{member.handle}</div>
                  </td>
                  <td className="retro-meta">
                    {member.moodEmoticon} {member.headline}
                  </td>
                  <td>{sceneLabel(member.scene)}</td>
                  <td className="retro-meta">{member.location || "—"}</td>
                  <td className="retro-meta">{member.profileViews.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      )}

      <Box title="Search the layout gallery">
        <p style={{ marginTop: 0 }}>
          There are hundreds of looks in the theme gallery. Filter by scene,
          colour or vibe.
        </p>
        <BtnLink to="/themes" small variant="primary">
          Open the layout gallery
        </BtnLink>
      </Box>
    </div>
  );
}
