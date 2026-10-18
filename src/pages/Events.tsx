import { api } from "@/convex/_generated/api";
import {
  Box,
  Btn,
  Empty,
  Field,
  Loading,
  Notice,
  TextArea,
  TextInput,
} from "@/components/retro";
import { formatDateTime, timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Link } from "react-router";

export default function Events() {
  const session = useSession();
  const events = useQuery(api.content.events, {});
  const createEvent = useMutation(api.content.createEvent);
  const toggle = useMutation(api.content.toggleEventAttendance);
  const { busy, error, ok, run } = useSubmit();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startsAt, setStartsAt] = useState("");

  return (
    <div>
      <Box title="Events">
        <p style={{ marginTop: 0 }}>
          Shows, swap meets, zine fairs, movie nights. Times are shown in your
          local timezone.
        </p>
      </Box>

      {events === undefined ? (
        <Loading what="events" />
      ) : events.length === 0 ? (
        <Box title="No events listed">
          <Empty>Nothing on the calendar yet. Add the first one below.</Empty>
        </Box>
      ) : (
        events.map((event) => (
          <div key={event._id} className="retro-box" style={{ marginBottom: 8 }}>
            <div className="retro-box-title">
              <span>{event.title}</span>
              <span style={{ fontWeight: "normal", fontSize: 10 }}>
                {formatDateTime(event.startsAt)}
              </span>
            </div>
            <div className="retro-box-body">
              <table className="retro-table" style={{ marginBottom: 5 }}>
                <tbody>
                  <tr>
                    <th style={{ width: 100 }}>When</th>
                    <td>{formatDateTime(event.startsAt)}</td>
                  </tr>
                  <tr>
                    <th>Where</th>
                    <td>{event.location || "location TBA"}</td>
                  </tr>
                  <tr>
                    <th>Host</th>
                    <td>
                      {event.host ? (
                        <Link to={`/profile/${event.host.handle}`}>
                          {event.host.displayName}
                        </Link>
                      ) : (
                        "a deleted member"
                      )}
                    </td>
                  </tr>
                  <tr>
                    <th>Going</th>
                    <td>
                      {event.attendeeCount} · posted {timeAgo(event.createdAt)}
                    </td>
                  </tr>
                </tbody>
              </table>
              {event.description ? (
                <div style={{ whiteSpace: "pre-wrap", marginBottom: 5 }}>
                  {event.description}
                </div>
              ) : null}
              {session.profile ? (
                <Btn
                  small
                  variant={event.attending ? "default" : "primary"}
                  disabled={busy}
                  onClick={() =>
                    run(
                      async () => {
                        const result = await toggle({ eventId: event._id });
                        return result.attending;
                      },
                      undefined,
                    )
                  }
                >
                  {event.attending ? "Can't go anymore" : "I'm going"}
                </Btn>
              ) : null}
            </div>
          </div>
        ))
      )}

      <Box title="Add an event">
        {session.profile ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const timestamp = Date.parse(startsAt);
              void run(async () => {
                await createEvent({
                  title,
                  description,
                  location,
                  startsAt: timestamp,
                });
                setTitle("");
                setDescription("");
                setLocation("");
                setStartsAt("");
              }, "Event added to the calendar.");
            }}
          >
            <Field label="Event name">
              <TextInput
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={90}
                required
                style={{ width: 300, maxWidth: "100%" }}
              />
            </Field>
            <Field label="When">
              <TextInput
                type="datetime-local"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
                required
              />
            </Field>
            <Field label="Where">
              <TextInput
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                maxLength={120}
                style={{ width: 300, maxWidth: "100%" }}
              />
            </Field>
            <Field label="Details">
              <TextArea
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={2000}
              />
            </Field>
            <Btn type="submit" variant="primary" disabled={busy}>
              Add event
            </Btn>
          </form>
        ) : (
          <p style={{ marginTop: 0 }}>
            <Link to="/login">Log in</Link> to add an event.
          </p>
        )}
        {error ? <Notice>{error}</Notice> : null}
        {ok ? <Notice kind="ok">{ok}</Notice> : null}
      </Box>
    </div>
  );
}
