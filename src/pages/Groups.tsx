import { api } from "@/convex/_generated/api";
import {
  Box,
  Btn,
  BtnLink,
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
import { Link, useNavigate } from "react-router";

const CATEGORIES = [
  "general",
  "music",
  "layouts",
  "local scene",
  "art",
  "gaming",
  "photography",
  "support",
];

export default function Groups() {
  const session = useSession();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("all");
  const groups = useQuery(api.content.groups, { term, category });
  const createGroup = useMutation(api.content.createGroup);
  const { busy, error, ok, run } = useSubmit();

  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [newCategory, setNewCategory] = useState("general");

  return (
    <div>
      <Box title="Groups">
        <p style={{ marginTop: 0 }}>
          Little corners of the site for one obsession each. Join as many as you
          like — no algorithm decides what you see.
        </p>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <TextInput
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="search groups"
            style={{ width: 220 }}
          />
          <Select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">all categories</option>
            {CATEGORIES.map((choice) => (
              <option key={choice} value={choice}>
                {choice}
              </option>
            ))}
          </Select>
        </div>
      </Box>

      {groups === undefined ? (
        <Loading what="groups" />
      ) : groups.length === 0 ? (
        <Box title="No groups match">
          <Empty>Try a different word, or start the group yourself below.</Empty>
        </Box>
      ) : (
        <div className="retro-grid-2">
          {groups.map((group) => (
            <div key={group._id} className="retro-box">
              <div className="retro-box-title">
                <span>
                  <Link to={`/groups/${group._id}`} style={{ color: "inherit" }}>
                    {group.name}
                  </Link>
                </span>
                <span style={{ fontWeight: "normal", fontSize: 10 }}>
                  {group.category}
                </span>
              </div>
              <div className="retro-box-body">
                <div className="retro-meta">{group.tagline || "no tagline yet"}</div>
                <div style={{ marginTop: 4 }} className="retro-meta">
                  {group.memberCount} member{group.memberCount === 1 ? "" : "s"} ·
                  started {timeAgo(group.createdAt)} by{" "}
                  {group.owner ? (
                    <Link to={`/profile/${group.owner.handle}`}>
                      {group.owner.displayName}
                    </Link>
                  ) : (
                    "a deleted member"
                  )}
                </div>
                <div style={{ marginTop: 5 }}>
                  <BtnLink to={`/groups/${group._id}`} small variant="primary">
                    Open group
                  </BtnLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Box title="Start a group">
        {session.profile ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                const id = await createGroup({
                  name,
                  tagline,
                  description,
                  category: newCategory,
                });
                setName("");
                setTagline("");
                setDescription("");
                navigate(`/groups/${id}`);
              }, "Group created.");
            }}
          >
            <Field label="Group name">
              <TextInput
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={60}
                required
                style={{ width: 280, maxWidth: "100%" }}
              />
            </Field>
            <Field label="Tagline">
              <TextInput
                value={tagline}
                onChange={(event) => setTagline(event.target.value)}
                maxLength={120}
                style={{ width: "100%" }}
              />
            </Field>
            <Field label="Category">
              <Select
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
              >
                {CATEGORIES.map((choice) => (
                  <option key={choice} value={choice}>
                    {choice}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="What is this group for?">
              <TextArea
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={3000}
              />
            </Field>
            <Btn type="submit" variant="primary" disabled={busy}>
              {busy ? "Creating…" : "Create group"}
            </Btn>
          </form>
        ) : (
          <p style={{ marginTop: 0 }}>
            <Link to="/login">Log in</Link> to start a group.
          </p>
        )}
        {error ? <Notice>{error}</Notice> : null}
        {ok ? <Notice kind="ok">{ok}</Notice> : null}
      </Box>
    </div>
  );
}
