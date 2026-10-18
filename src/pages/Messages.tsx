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
  Tabs,
} from "@/components/retro";
import { timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";

type MailItem = {
  _id: Id<"messages">;
  subject: string;
  body: string;
  createdAt: number;
  readAt: number | null;
  direction: "in" | "out";
  other: {
    handle: string;
    displayName: string;
    avatarUrl?: string;
  } | null;
};

export default function Messages() {
  const session = useSession();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "inbox";
  const toParam = params.get("to") ?? "";

  const inbox = useQuery(api.messages.inbox);
  const sent = useQuery(api.messages.sent);
  const recipients = useQuery(api.messages.recipients);
  const send = useMutation(api.messages.send);
  const markRead = useMutation(api.messages.markRead);
  const remove = useMutation(api.messages.remove);
  const { busy, error, ok, run } = useSubmit();

  const [openId, setOpenId] = useState<string | null>(null);
  // the "to" field follows ?to= until the member types their own value
  const [toDraft, setToDraft] = useState<string | null>(null);
  const to = toDraft ?? toParam;
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  if (!session.profile) {
    return (
      <Box title="Mail">
        <p style={{ marginTop: 0 }}>
          <Link to="/login">Log in</Link> to read and send messages.
        </p>
      </Box>
    );
  }

  const items: MailItem[] =
    tab === "sent" ? (sent?.items ?? []) : (inbox?.items ?? []);

  function open(item: MailItem) {
    setOpenId(openId === item._id ? null : item._id);
    if (item.direction === "in" && !item.readAt) {
      void markRead({ messageId: item._id }).catch(() => undefined);
    }
  }

  return (
    <div>
      <Tabs
        active={tab === "sent" ? "/messages?tab=sent" : "/messages"}
        items={[
          { to: "/messages", label: "Inbox", badge: inbox?.unread ?? 0 },
          { to: "/messages?tab=sent", label: "Sent" },
          { to: "/messages?tab=compose", label: "New message" },
        ]}
      />

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      {tab === "compose" ? (
        <Box title="Send a message">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                await send({ toHandle: to, subject, body });
                setSubject("");
                setBody("");
                setParams({ tab: "sent" });
              }, "Message sent.");
            }}
          >
            <Field label="To" hint="their username, without the @">
              <TextInput
                value={to}
                onChange={(event) => setToDraft(event.target.value)}
                placeholder="xX_vampireheart_Xx"
                style={{ width: 240 }}
                required
              />
            </Field>
            <Field label="Subject">
              <TextInput
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                maxLength={90}
                style={{ width: "100%" }}
              />
            </Field>
            <Field label="Message">
              <TextArea
                rows={8}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={4000}
                required
              />
            </Field>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              <Btn type="submit" variant="primary" disabled={busy}>
                {busy ? "Sending…" : "Send message"}
              </Btn>
              <BtnLink to="/messages" small>
                Back to inbox
              </BtnLink>
            </div>
            {recipients && recipients.length > 0 ? (
              <p className="retro-meta" style={{ marginBottom: 0 }}>
                Friends you can mail:{" "}
                {recipients.map((friend, index) => (
                  <span key={friend._id}>
                    {index > 0 ? " · " : ""}
                    <button
                      type="button"
                      className="retro-linkish"
                      onClick={() => setToDraft(friend.handle)}
                    >
                      {friend.displayName}
                    </button>
                  </span>
                ))}
              </p>
            ) : null}
          </form>
        </Box>
      ) : (
        <Box
          title={tab === "sent" ? "Sent messages" : "Inbox"}
          right={
            <span style={{ fontWeight: "normal", fontSize: 10 }}>
              {items.length} message{items.length === 1 ? "" : "s"}
            </span>
          }
        >
          {items === undefined ? (
            <Loading what="mail" />
          ) : items.length === 0 ? (
            <Empty>
              Nothing here.{" "}
              <Link to="/messages?tab=compose">Write something</Link>.
            </Empty>
          ) : (
            items.map((item) => (
              <div key={item._id} className="retro-mail-row">
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <Avatar
                    name={item.other?.displayName ?? "unknown"}
                    url={item.other?.avatarUrl}
                    size={32}
                  />
                  <div style={{ flex: 1, minWidth: 140 }}>
                    <button
                      type="button"
                      onClick={() => open(item)}
                      className="retro-linkish"
                      style={{ fontWeight: item.readAt || tab === "sent" ? "bold" : "normal" }}
                    >
                      {item.subject}
                    </button>
                    <div className="retro-meta">
                      {item.direction === "in" ? "from" : "to"}{" "}
                      {item.other ? (
                        <Link to={`/profile/${item.other.handle}`}>
                          {item.other.displayName}
                        </Link>
                      ) : (
                        "a deleted member"
                      )}{" "}
                      · {timeAgo(item.createdAt)}
                      {!item.readAt && item.direction === "in" ? " · unread" : ""}
                    </div>
                  </div>
                  <Btn
                    small
                    onClick={() =>
                      run(
                        () =>
                          remove({
                            messageId: item._id,
                            box: item.direction === "in" ? "in" : "out",
                          }),
                        "Message deleted.",
                      )
                    }
                  >
                    delete
                  </Btn>
                  {item.other ? (
                    <BtnLink
                      to={`/messages?tab=compose&to=${item.other.handle}`}
                      small
                    >
                      reply
                    </BtnLink>
                  ) : null}
                </div>
                {openId === item._id ? (
                  <div className="retro-mail-body">{item.body}</div>
                ) : null}
              </div>
            ))
          )}
        </Box>
      )}

      <Box title="Old-school mail etiquette">
        <p style={{ marginTop: 0 }} className="retro-meta">
          No read receipts, no typing indicators, no algorithm. Just you, a
          subject line and the hope that they reply before you log off.
        </p>
      </Box>
    </div>
  );
}
