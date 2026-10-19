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
import { RecipientPicker, type Recipient } from "@/components/RecipientPicker";
import { timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";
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
  const friends = useQuery(api.messages.recipients);
  const send = useMutation(api.messages.send);
  const markRead = useMutation(api.messages.markRead);
  const remove = useMutation(api.messages.remove);
  const { busy, error, ok, run } = useSubmit();

  const [openId, setOpenId] = useState<string | null>(null);

  // Both the picked friend and the typed text remember which ?to= they belong
  // to, so a new reply link starts fresh without resetting state in an effect.
  const [choice, setChoice] = useState<{
    forParam: string;
    value: Recipient | null;
  } | null>(null);
  const [draftState, setDraftState] = useState<{
    forParam: string;
    text: string;
  } | null>(null);

  // Reply links open `?tab=compose&to=handle`. A friend's handle becomes a
  // chip; anything else stays as typed text, so old reply links still work.
  const replyRecipient = useMemo(() => {
    if (!toParam || !friends) return null;
    const wanted = toParam.trim().toLowerCase().replace(/^@+/, "");
    return friends.find((friend) => friend.handle === wanted) ?? null;
  }, [friends, toParam]);

  const chosen = choice && choice.forParam === toParam ? choice.value : undefined;
  const recipient = chosen === undefined ? replyRecipient : chosen;
  const to =
    draftState && draftState.forParam === toParam
      ? draftState.text
      : recipient
        ? recipient.handle
        : toParam;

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
                const handle = to.trim().replace(/^@+/, "");
                if (!recipient && !handle) {
                  throw new Error("Choose who this message is going to.");
                }
                if (recipient) {
                  await send({ toProfileId: recipient._id, subject, body });
                } else {
                  await send({ toHandle: handle, subject, body });
                }
                setChoice(null);
                setDraftState(null);
                setSubject("");
                setBody("");
                setParams({ tab: "sent" });
              }, "Message sent.");
            }}
          >
            <Field label="To" hint="start typing a friend's name">
              <RecipientPicker
                value={recipient}
                onChange={(next) => {
                  setChoice({ forParam: toParam, value: next });
                  setDraftState({ forParam: toParam, text: next ? next.handle : "" });
                }}
                draft={to}
                onDraftChange={(next) =>
                  setDraftState({ forParam: toParam, text: next })
                }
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
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              Suggestions come from your friends. To mail someone else, type
              their exact username.
            </p>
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
