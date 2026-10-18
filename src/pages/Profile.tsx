import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ProfileBoard } from "@/components/ProfileBoard";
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
import type { Track } from "@/components/MusicPlayer";
import { formatMonthYear, timeAgo } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import {
  buildThemeCss,
  defaultSettings,
  normalizeSettings,
} from "@/convex/lib/themeCore";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

export default function Profile() {
  const { handle = "" } = useParams();
  const session = useSession();
  const result = useQuery(api.profiles.byHandle, { handle });
  const friendsData = useQuery(api.friends.list, { handle });
  const comments = useQuery(api.interactions.comments, { handle });
  const testimonials = useQuery(api.interactions.testimonials, { handle });

  const profileId = result?.profile?._id;
  const status = useQuery(
    api.friends.status,
    profileId ? { profileId } : "skip",
  );

  const addView = useMutation(api.profiles.addView);
  const addComment = useMutation(api.interactions.addComment);
  const removeComment = useMutation(api.interactions.removeComment);
  const addTestimonial = useMutation(api.interactions.addTestimonial);
  const approveTestimonial = useMutation(api.interactions.approveTestimonial);
  const removeTestimonial = useMutation(api.interactions.removeTestimonial);
  const sendRequest = useMutation(api.friends.send);
  const respond = useMutation(api.friends.respond);
  const removeFriend = useMutation(api.friends.remove);
  const block = useMutation(api.profiles.block);
  const report = useMutation(api.interactions.report);

  const { busy, error, ok, run } = useSubmit();
  const [commentBody, setCommentBody] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: Id<"comments">; name: string } | null>(
    null,
  );
  const [testimonialBody, setTestimonialBody] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [showReport, setShowReport] = useState(false);

  const isOwner = Boolean(result?.isOwner);

  useEffect(() => {
    // guests browse read-only: only signed-in members record a profile view
    if (!handle || isOwner || !session.isAuthenticated) return;
    void addView({ handle }).catch(() => undefined);
  }, [handle, isOwner, addView, session.isAuthenticated]);

  if (result === undefined) return <Loading what="profile" />;

  if (result === null) {
    return (
      <Box title="Profile not found">
        <p style={{ marginTop: 0 }}>
          There is no member called <b>@{handle}</b>.
        </p>
        <BtnLink to="/browse">Browse other members</BtnLink>
      </Box>
    );
  }

  if (!result.canView) {
    return (
      <Box title="This profile is private">
        <p style={{ marginTop: 0 }}>
          @{handle} keeps their page to friends only.
        </p>
        {result.blocked ? (
          <Notice>
            You cannot view this profile because one of you has blocked the
            other.
          </Notice>
        ) : null}
        <BtnLink to="/browse">Browse other members</BtnLink>
      </Box>
    );
  }

  if (!result.profile) {
    return (
      <Box title="Profile not found">
        <p style={{ marginTop: 0 }}>
          There is no member called <b>@{handle}</b>.
        </p>
        <BtnLink to="/browse">Browse other members</BtnLink>
      </Box>
    );
  }

  const profile = result.profile;
  const savedSettings = normalizeSettings(
    profile.themeSettings ?? defaultSettings(),
  );
  // a banner uploaded from account settings lives on the profile; show it even
  // when the saved layout has no banner picture of its own
  const uploadedBanner =
    !savedSettings.banner.imageUrl && profile.bannerUrl ? profile.bannerUrl : "";
  const settings = uploadedBanner
    ? {
        ...savedSettings,
        banner: { ...savedSettings.banner, imageUrl: uploadedBanner },
      }
    : savedSettings;
  // Rebuild from the saved settings instead of trusting the stored blob: older
  // versions wrote picture URLs without url("…"), which browsers drop, so a
  // stored themeCss can hide a banner that is actually saved.
  const css = buildThemeCss(settings, settings.advancedCss);
  const showFavorites = isOwner || (profile.privacy?.showFavoriteThings ?? true);
  const showTop8 = isOwner || (profile.privacy?.showTop8 ?? true);
  const top8 = (showTop8 ? (friendsData?.top8 ?? []) : []).map((row) => ({
    name: row.profile.displayName,
    handle: row.profile.handle,
    avatarUrl: row.profile.avatarUrl,
  }));
  const friends = friendsData?.friends ?? [];
  // the profile page plays exactly the song the member chose; the rest of the
  // library stays on the music page
  const tracks: Track[] = profile.profileSong?.url
    ? [
        {
          title: profile.profileSong.title,
          artist: profile.profileSong.artist,
          album: profile.profileSong.album,
          year: profile.profileSong.year,
          url: profile.profileSong.url,
          artworkUrl: profile.profileSong.artworkUrl,
        },
      ]
    : [];

  const canComment =
    isOwner ||
    (profile.privacy?.allowComments ?? true) &&
      (!(profile.privacy?.commentsFriendsOnly ?? false) ||
        status?.kind === "friends");

  const friendAction = () => {
    if (!profileId) return null;
    if (status?.kind === "self") return <i>This is you.</i>;
    if (status?.kind === "friends") {
      return (
        <span>
          <b className="retro-online">✓ You are friends</b>
          <br />
          {status.rank ? <span className="retro-meta">Top 8 position #{status.rank}</span> : null}
          <div style={{ marginTop: 3, display: "flex", gap: 3, flexWrap: "wrap" }}>
            <BtnLink to="/friends" small>
              Edit Top 8
            </BtnLink>
            <Btn
              small
              disabled={busy}
              onClick={() => run(() => removeFriend({ profileId }), "Friend removed.")}
            >
              Remove
            </Btn>
          </div>
        </span>
      );
    }
    if (status?.kind === "pending_in") {
      return (
        <span>
          <b>This member wants to be your friend!</b>
          <div style={{ marginTop: 3, display: "flex", gap: 3 }}>
            <Btn
              small
              variant="primary"
              disabled={busy}
              onClick={() =>
                run(() => respond({ profileId, accept: true }), "You are now friends.")
              }
            >
              Accept
            </Btn>
            <Btn
              small
              disabled={busy}
              onClick={() =>
                run(() => respond({ profileId, accept: false }), "Request declined.")
              }
            >
              Decline
            </Btn>
          </div>
        </span>
      );
    }
    if (status?.kind === "pending_out") {
      return (
        <span>
          <i>Friend request pending…</i>
          <div style={{ marginTop: 3 }}>
            <Link to="/friends">see my requests</Link>
          </div>
        </span>
      );
    }
    return (
      <Btn
        small
        variant="primary"
        disabled={busy}
        onClick={() =>
          run(() => sendRequest({ profileId }), "Friend request sent.")
        }
      >
        Add to friends
      </Btn>
    );
  };

  const contactActions = (
    <div style={{ marginTop: 5 }}>
      {session.profile ? (
        <>
          {friendAction()}
          <div style={{ marginTop: 5, display: "flex", gap: 4, flexWrap: "wrap" }}>
            <BtnLink to={`/messages?to=${profile.handle}`} small>
              Send message
            </BtnLink>
            {!isOwner && profileId ? (
              <Btn
                small
                disabled={busy}
                onClick={() => run(() => block({ profileId }), "Member blocked.")}
              >
                Block member
              </Btn>
            ) : null}
            {!isOwner ? (
              <Btn small onClick={() => setShowReport((value) => !value)}>
                Report
              </Btn>
            ) : null}
          </div>
        </>
      ) : (
        <span>
          <Link to="/login">Log in</Link> to add {profile.displayName.split(" ")[0]} as a friend.
        </span>
      )}
    </div>
  );

  const commentsSlot = (
    <div className="ms-box">
      <div className="ms-box-header">
        <span className="ms-heading">
          Comments ({comments?.length ?? 0})
        </span>
        <span style={{ fontWeight: "normal", fontSize: 10 }}>
          {profile.privacy?.commentsFriendsOnly ? "friends only" : "anyone can post"}
        </span>
      </div>
      <div className="ms-box-body">
        {canComment ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void run(
                () =>
                  addComment({
                    handle,
                    body: commentBody,
                    ...(replyTo ? { parentId: replyTo.id } : {}),
                  }),
                replyTo ? "Reply posted." : "Comment posted.",
              ).then((done) => {
                if (done !== undefined) {
                  setCommentBody("");
                  setReplyTo(null);
                }
              });
            }}
            style={{ marginBottom: 6 }}
          >
            {replyTo ? (
              <div className="retro-subbox" style={{ marginBottom: 3 }}>
                Replying to <b>{replyTo.name}</b> ·{" "}
                <button
                  type="button"
                  className="retro-linkish"
                  onClick={() => setReplyTo(null)}
                >
                  cancel reply
                </button>
              </div>
            ) : null}
            <TextArea
              rows={3}
              value={commentBody}
              maxLength={1200}
              onChange={(event) => setCommentBody(event.target.value)}
              placeholder={
                replyTo
                  ? `reply to ${replyTo.name}…`
                  : `leave ${profile.displayName} a comment…`
              }
            />
            <div style={{ marginTop: 3 }}>
              <Btn type="submit" small variant="primary" disabled={busy}>
                {busy ? "Posting…" : replyTo ? "Post reply" : "Post comment"}
              </Btn>{" "}
              <span className="retro-meta">be nice. or at least be interesting.</span>
            </div>
          </form>
        ) : (
          <Notice kind="info">
            Comments are closed on this profile right now.
          </Notice>
        )}

        {comments === undefined ? (
          <div className="retro-meta">Loading comments…</div>
        ) : comments.length === 0 ? (
          <Empty>No comments yet. Nobody has said anything. Yet.</Empty>
        ) : (
          comments.map((comment) => (
            <div
              key={comment._id}
              className="ms-comment"
              style={comment.parentId ? { marginLeft: 26 } : undefined}
            >
              <Avatar
                name={comment.author?.displayName ?? "deleted"}
                url={comment.author?.avatarUrl}
                size={34}
              />
              <div style={{ flex: 1 }}>
                <div>
                  {comment.author ? (
                    <Link to={`/profile/${comment.author.handle}`}>
                      <b>{comment.author.displayName}</b>
                    </Link>
                  ) : (
                    <b>a deleted member</b>
                  )}{" "}
                  <span className="retro-meta">{timeAgo(comment.createdAt)}</span>
                </div>
                <div style={{ whiteSpace: "pre-wrap" }}>
                  {comment.parentId ? (
                    <span className="retro-meta">↳ </span>
                  ) : null}
                  {comment.body}
                </div>
                <div style={{ marginTop: 2, display: "flex", gap: 3 }}>
                  {!comment.parentId && canComment && session.profile ? (
                    <Btn
                      small
                      disabled={busy}
                      onClick={() =>
                        setReplyTo({
                          id: comment._id,
                          name: comment.author?.displayName ?? "this comment",
                        })
                      }
                    >
                      reply
                    </Btn>
                  ) : null}
                  {isOwner || session.profile?._id === comment.author?._id ? (
                    <Btn
                      small
                      disabled={busy}
                      onClick={() =>
                        run(
                          () => removeComment({ commentId: comment._id }),
                          "Comment deleted.",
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
    </div>
  );

  const testimonialsSlot = (
    <div className="ms-box">
      <div className="ms-box-header">
        <span className="ms-heading">
          Testimonials ({testimonials?.length ?? 0})
        </span>
        <span style={{ fontWeight: "normal", fontSize: 10 }}>
          {isOwner ? "approve them below" : "write one for them"}
        </span>
      </div>
      <div className="ms-box-body">
        {session.profile && !isOwner ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void run(
                () => addTestimonial({ handle, body: testimonialBody }),
                "Testimonial sent — it shows once they approve it.",
              ).then((done) => {
                if (done !== undefined) setTestimonialBody("");
              });
            }}
            style={{ marginBottom: 6 }}
          >
            <TextArea
              rows={3}
              value={testimonialBody}
              maxLength={1500}
              onChange={(event) => setTestimonialBody(event.target.value)}
              placeholder="write something nice about them (10+ characters)"
            />
            <div style={{ marginTop: 3 }}>
              <Btn type="submit" small variant="primary" disabled={busy}>
                Leave testimonial
              </Btn>
            </div>
          </form>
        ) : null}

        {testimonials === undefined ? (
          <div className="retro-meta">Loading testimonials…</div>
        ) : testimonials.length === 0 ? (
          <Empty>No testimonials yet.</Empty>
        ) : (
          testimonials.map((entry) => (
            <div key={entry._id} className="ms-comment">
              <Avatar
                name={entry.author?.displayName ?? "deleted"}
                url={entry.author?.avatarUrl}
                size={34}
              />
              <div style={{ flex: 1 }}>
                <div>
                  {entry.author ? (
                    <Link to={`/profile/${entry.author.handle}`}>
                      <b>{entry.author.displayName}</b>
                    </Link>
                  ) : (
                    <b>a deleted member</b>
                  )}{" "}
                  <span className="retro-meta">
                    {timeAgo(entry.createdAt)}
                    {entry.approved ? "" : " · waiting for approval"}
                  </span>
                </div>
                <div className="ms-quote" style={{ whiteSpace: "pre-wrap" }}>
                  {entry.body}
                </div>
                {isOwner || session.profile?._id === entry.author?._id ? (
                  <div style={{ marginTop: 2, display: "flex", gap: 3 }}>
                    {isOwner && !entry.approved ? (
                      <Btn
                        small
                        variant="primary"
                        disabled={busy}
                        onClick={() =>
                          run(() =>
                            approveTestimonial({
                              testimonialId: entry._id,
                              approved: true,
                            }),
                          )
                        }
                      >
                        approve
                      </Btn>
                    ) : null}
                    <Btn
                      small
                      disabled={busy}
                      onClick={() =>
                        run(
                          () => removeTestimonial({ testimonialId: entry._id }),
                          "Testimonial removed.",
                        )
                      }
                    >
                      delete
                    </Btn>
                  </div>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div>
      {isOwner ? (
        <Box title="You are looking at your own profile">
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
            <BtnLink to="/editor" variant="primary" small>
              Customize my layout
            </BtnLink>
            <BtnLink to="/settings" small>
              Edit my details
            </BtnLink>
            <BtnLink to="/friends" small>
              Arrange my Top 8
            </BtnLink>
            <BtnLink to="/music" small>
              My music
            </BtnLink>
            <span className="retro-meta">
              {(profile.profileViews ?? 0).toLocaleString()} views · member since{" "}
              {formatMonthYear(profile.createdAt)}
            </span>
          </div>
        </Box>
      ) : null}

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      {showReport && profileId ? (
        <Box title="Report this profile">
          <TextArea
            rows={2}
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            placeholder="What's wrong? (harassment, stolen content, malicious CSS…)"
          />
          <div style={{ marginTop: 3 }}>
            <Btn
              small
              variant="primary"
              disabled={busy}
              onClick={() =>
                run(
                  () =>
                    report({
                      targetKind: "profile",
                      targetId: String(profileId),
                      reason: reportReason,
                    }),
                  "Thanks — the report is in the queue.",
                ).then(() => {
                  setShowReport(false);
                  setReportReason("");
                })
              }
            >
              Send report
            </Btn>{" "}
            <Btn small onClick={() => setShowReport(false)}>
              Cancel
            </Btn>
          </div>
        </Box>
      ) : null}

      <ProfileBoard
        profile={{
          displayName: profile.displayName,
          handle: profile.handle,
          moodEmoticon: profile.moodEmoticon,
          headline: profile.headline,
          location: profile.location,
          age: profile.age,
          gender: profile.gender,
          avatarUrl: profile.avatarUrl,
          bio: profile.bio,
          whoIdLikeToMeet: profile.whoIdLikeToMeet,
          interests: profile.interests,
          favoriteMusic: showFavorites ? profile.favoriteMusic : "",
          favoriteMovies: showFavorites ? profile.favoriteMovies : "",
          favoriteTv: showFavorites ? profile.favoriteTv : "",
          favoriteBooks: showFavorites ? profile.favoriteBooks : "",
          heroes: showFavorites ? profile.heroes : "",
          songTitle: profile.songTitle,
          songArtist: profile.songArtist,
          profileViews: profile.profileViews ?? 0,
          createdAt: profile.createdAt,
          lastActiveAt: profile.lastActiveAt,
          scene: profile.scene,
          showOnlineStatus: isOwner || (profile.privacy?.showOnlineStatus ?? true),
        }}
        settings={settings}
        css={css}
        tracks={tracks}
        top8={top8}
        friendsCount={friends.length}
        hidePlayer={profile.profileSongHidden}
        autoPlayMusic={profile.musicAutoplay}
        slots={{
          comments: commentsSlot,
          testimonials: testimonialsSlot,
          contactBox: contactActions,
        }}
      />

      <Box title="Not the page you were looking for?">
        <p style={{ marginTop: 0, marginBottom: 4 }} className="retro-meta">
          Every profile on RetroSpace is its own layout. Wander into a few.
        </p>
        <BtnLink to="/browse" small>
          Browse members
        </BtnLink>{" "}
        <BtnLink to="/themes" small>
          Browse layouts
        </BtnLink>
      </Box>
    </div>
  );
}
