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
  Select,
  TextArea,
  TextInput,
} from "@/components/retro";
import { ScenePicker } from "@/components/ScenePicker";
import { MOOD_EMOTICONS } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useSiteTheme } from "@/lib/siteTheme";
import { getSiteTheme } from "@/lib/siteThemes";
import { useSubmit } from "@/lib/useSubmit";
import { imageFileProblem, uploadToStorage } from "@/lib/upload";
import { useMutation, useQuery } from "convex/react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";

export default function Settings() {
  const session = useSession();
  const navigate = useNavigate();
  const profile = useQuery(api.profiles.current);
  const blocked = useQuery(api.profiles.blocked);
  const update = useMutation(api.profiles.update);
  const updatePrivacy = useMutation(api.profiles.updatePrivacy);
  const unblock = useMutation(api.profiles.unblock);
  const deleteAccount = useMutation(api.profiles.deleteAccount);
  const { theme: siteTheme, setTheme: setSiteTheme } = useSiteTheme();
  const saveSiteTheme = useMutation(api.profiles.setSiteTheme);
  const currentSiteTheme = getSiteTheme(siteTheme);

  /** Applies a global website theme here and remembers it on the account. */
  function chooseSiteTheme(themeId: string) {
    setSiteTheme(themeId);
    if (!session.profile) return;
    void saveSiteTheme({ themeId }).catch(() => undefined);
  }
  const generateUploadUrl = useMutation(api.profiles.generateUploadUrl);
  const setAvatar = useMutation(api.profiles.setAvatarFromStorage);
  const setBanner = useMutation(api.profiles.setBannerFromStorage);
  const clearBanner = useMutation(api.profiles.clearBanner);
  const { busy, error, ok, run, setError, setOk } = useSubmit();

  type FormValues = {
    displayName: string;
    headline: string;
    moodEmoticon: string;
    location: string;
    age: string;
    gender: string;
    scene: string;
    bio: string;
    whoIdLikeToMeet: string;
    interests: string;
    favoriteMusic: string;
    favoriteMovies: string;
    favoriteTv: string;
    favoriteBooks: string;
    heroes: string;
  };

  // edits the member has typed; everything else mirrors the saved profile
  const [edits, setEdits] = useState<Partial<FormValues>>({});
  const [uploading, setUploading] = useState<"avatar" | "banner" | null>(null);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  const form: FormValues = {
    displayName: edits.displayName ?? profile?.displayName ?? "",
    headline: edits.headline ?? profile?.headline ?? "",
    moodEmoticon: edits.moodEmoticon ?? profile?.moodEmoticon ?? ":)",
    location: edits.location ?? profile?.location ?? "",
    age: edits.age ?? (profile?.age ? String(profile.age) : ""),
    gender: edits.gender ?? profile?.gender ?? "",
    scene: edits.scene ?? profile?.scene ?? "emo",
    bio: edits.bio ?? profile?.bio ?? "",
    whoIdLikeToMeet: edits.whoIdLikeToMeet ?? profile?.whoIdLikeToMeet ?? "",
    interests: edits.interests ?? profile?.interests ?? "",
    favoriteMusic: edits.favoriteMusic ?? profile?.favoriteMusic ?? "",
    favoriteMovies: edits.favoriteMovies ?? profile?.favoriteMovies ?? "",
    favoriteTv: edits.favoriteTv ?? profile?.favoriteTv ?? "",
    favoriteBooks: edits.favoriteBooks ?? profile?.favoriteBooks ?? "",
    heroes: edits.heroes ?? profile?.heroes ?? "",
  };

  if (!session.profile) {
    return (
      <Box title="Account settings">
        <p style={{ marginTop: 0 }}>
          <Link to="/login">Log in</Link> to change your account.
        </p>
      </Box>
    );
  }

  if (profile === undefined) return <Loading what="your settings" />;
  if (profile === null) {
    return (
      <Box title="Account settings">
        <p style={{ marginTop: 0 }}>
          Your profile could not be loaded. Try refreshing, or sign in again.
        </p>
      </Box>
    );
  }

  const privacy = profile.privacy;

  function set<K extends keyof FormValues>(key: K, value: string) {
    setEdits((current) => ({ ...current, [key]: value }));
  }

  async function upload(kind: "avatar" | "banner", file: File) {
    const problem = imageFileProblem(file);
    if (problem) {
      setError(problem);
      setOk(null);
      return;
    }
    setUploading(kind);
    setUploadPercent(0);
    setError(null);
    setOk(null);
    try {
      const uploadUrl = await generateUploadUrl({});
      const storageId = (await uploadToStorage(
        uploadUrl,
        file,
        setUploadPercent,
      )) as never;

      if (kind === "avatar") {
        await setAvatar({ storageId });
        if (avatarInput.current) avatarInput.current.value = "";
        setOk("Profile picture saved.");
      } else {
        await setBanner({ storageId });
        if (bannerInput.current) bannerInput.current.value = "";
        setOk(
          "Banner saved to your profile and to your layout — open your page to see it.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(null);
      setUploadPercent(null);
    }
  }

  return (
    <div>
      <div className="retro-page-head">
        <div>
          <h1>Account settings</h1>
          <p className="retro-meta" style={{ margin: 0 }}>
            @{profile.handle} · member since{" "}
            {new Date(profile.createdAt).toLocaleDateString()} ·{" "}
            {(profile.profileViews ?? 0).toLocaleString()} views
          </p>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <BtnLink to={`/profile/${profile.handle}`} small>
            View my profile
          </BtnLink>
          <BtnLink to="/editor" small variant="primary">
            Edit my layout
          </BtnLink>
        </div>
      </div>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}

      <Box title="Site appearance">
        <p style={{ marginTop: 0 }}>
          How the website around your profile looks — navigation, boxes, forms,
          buttons and menus. Your profile page keeps its own colours, banner and
          decorations exactly as you designed them, and other members&apos; pages
          never change.
        </p>
        <p style={{ marginTop: 0 }}>
          Right now you are using{" "}
          <b>
            <span
              className="theme-swatch"
              style={{ background: currentSiteTheme.vars["--site-primary-bg"] }}
              aria-hidden="true"
            />
            {currentSiteTheme.name}
          </b>{" "}
          <span className="retro-meta">({currentSiteTheme.category})</span>
        </p>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <button
            type="button"
            className={`retro-btn ${siteTheme === "light" ? "retro-btn-primary" : ""}`}
            aria-pressed={siteTheme === "light"}
            onClick={() => chooseSiteTheme("light")}
          >
            ☀ Classic Light
          </button>
          <button
            type="button"
            className={`retro-btn ${siteTheme === "dark" ? "retro-btn-primary" : ""}`}
            aria-pressed={siteTheme === "dark"}
            onClick={() => chooseSiteTheme("dark")}
          >
            ☾ Retro Dark
          </button>
          <BtnLink to="/appearance" small>
            Browse all website themes
          </BtnLink>
        </div>
        <p className="retro-meta" style={{ marginBottom: 0 }}>
          Saved in this browser, and on your account when you are signed in, so it
          follows you to other devices. Profile designs are not affected.
        </p>
      </Box>

      <div className="retro-two-col">
        <div style={{ flex: "1 1 560px", minWidth: 0 }}>
          <Box title="My details">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void run(
                  () =>
                    update({
                      displayName: form.displayName,
                      headline: form.headline,
                      moodEmoticon: form.moodEmoticon,
                      location: form.location,
                      age: form.age ? Number(form.age) : undefined,
                      gender: form.gender,
                      scene: form.scene,
                      bio: form.bio,
                      whoIdLikeToMeet: form.whoIdLikeToMeet,
                      interests: form.interests,
                      favoriteMusic: form.favoriteMusic,
                      favoriteMovies: form.favoriteMovies,
                      favoriteTv: form.favoriteTv,
                      favoriteBooks: form.favoriteBooks,
                      heroes: form.heroes,
                    }),
                  "Your details are saved.",
                );
              }}
            >
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <Field label="Display name">
                  <TextInput
                    value={form.displayName}
                    onChange={(event) => set("displayName", event.target.value)}
                    maxLength={40}
                    required
                    style={{ width: 220 }}
                  />
                </Field>
                <Field label="Mood face">
                  <Select
                    value={form.moodEmoticon}
                    onChange={(event) => set("moodEmoticon", event.target.value)}
                  >
                    {MOOD_EMOTICONS.map((mood) => (
                      <option key={mood} value={mood}>
                        {mood}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label="Mood / status line">
                <TextInput
                  value={form.headline}
                  onChange={(event) => set("headline", event.target.value)}
                  maxLength={120}
                  style={{ width: "100%" }}
                  placeholder="~*~ currently obsessed with ~*~"
                />
              </Field>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <Field label="City">
                  <TextInput
                    value={form.location}
                    onChange={(event) => set("location", event.target.value)}
                    maxLength={60}
                    style={{ width: 180 }}
                  />
                </Field>
                <Field label="Age">
                  <TextInput
                    value={form.age}
                    onChange={(event) => set("age", event.target.value)}
                    inputMode="numeric"
                    style={{ width: 70 }}
                  />
                </Field>
                <Field label="Gender">
                  <TextInput
                    value={form.gender}
                    onChange={(event) => set("gender", event.target.value)}
                    maxLength={20}
                    style={{ width: 120 }}
                  />
                </Field>
                <Field label="Scene">
                  <ScenePicker
                    value={form.scene}
                    onChange={(key) => set("scene", key)}
                  />
                </Field>
              </div>

              <Field label="About me">
                <TextArea
                  rows={4}
                  value={form.bio}
                  onChange={(event) => set("bio", event.target.value)}
                  maxLength={2000}
                />
              </Field>
              <Field label="Who I'd like to meet">
                <TextArea
                  rows={3}
                  value={form.whoIdLikeToMeet}
                  onChange={(event) => set("whoIdLikeToMeet", event.target.value)}
                  maxLength={1000}
                />
              </Field>
              <Field label="General interests">
                <TextArea
                  rows={2}
                  value={form.interests}
                  onChange={(event) => set("interests", event.target.value)}
                  maxLength={1000}
                />
              </Field>
              <div className="retro-two-col">
                <Field label="Favourite music">
                  <TextArea
                    rows={2}
                    value={form.favoriteMusic}
                    onChange={(event) => set("favoriteMusic", event.target.value)}
                    maxLength={1000}
                  />
                </Field>
                <Field label="Favourite movies">
                  <TextArea
                    rows={2}
                    value={form.favoriteMovies}
                    onChange={(event) => set("favoriteMovies", event.target.value)}
                    maxLength={1000}
                  />
                </Field>
                <Field label="Favourite TV">
                  <TextArea
                    rows={2}
                    value={form.favoriteTv}
                    onChange={(event) => set("favoriteTv", event.target.value)}
                    maxLength={1000}
                  />
                </Field>
                <Field label="Favourite books">
                  <TextArea
                    rows={2}
                    value={form.favoriteBooks}
                    onChange={(event) => set("favoriteBooks", event.target.value)}
                    maxLength={1000}
                  />
                </Field>
              </div>
              <Field label="Heroes">
                <TextArea
                  rows={2}
                  value={form.heroes}
                  onChange={(event) => set("heroes", event.target.value)}
                  maxLength={1000}
                />
              </Field>
              <Btn type="submit" variant="primary" disabled={busy}>
                {busy ? "Saving…" : "Save my details"}
              </Btn>
            </form>
          </Box>

          <Box title="Privacy">
            <p style={{ marginTop: 0 }} className="retro-meta">
              These take effect immediately on your public page.
            </p>
            {(
              [
                ["profilePublic", "My profile is public", "Turn off to make your page friends-only."],
                ["showOnlineStatus", "Show when I'm online", "Displays “online now” on your profile."],
                ["allowComments", "Allow comments", "Off means nobody can post on your wall."],
                ["commentsFriendsOnly", "Only friends can comment", "Keeps strangers out of your comments."],
                ["allowFriendRequests", "Allow friend requests", "Off means nobody new can add you."],
                ["showTop8", "Show my Top 8", "Hide the Top 8 box on your profile."],
                ["showTestimonials", "Show testimonials", "Hide testimonials from visitors."],
                ["showFavoriteThings", "Show my favourites", "Hide music, movies, TV and books."],
              ] as const
            ).map(([key, label, hint]) => (
              <label
                key={key}
                style={{ display: "block", fontSize: 10, marginBottom: 4 }}
                title={hint}
              >
                <input
                  type="checkbox"
                  checked={Boolean(privacy?.[key])}
                  disabled={busy}
                  onChange={(event) =>
                    void run(
                      () => updatePrivacy({ [key]: event.target.checked } as never),
                      "Privacy updated.",
                    )
                  }
                />{" "}
                {label}
                <span className="retro-meta"> — {hint}</span>
              </label>
            ))}
          </Box>

          <Box title="Blocked members">
            {blocked === undefined ? (
              <Loading what="blocked members" />
            ) : blocked.length === 0 ? (
              <Empty>You haven't blocked anyone.</Empty>
            ) : (
              blocked.map((person) => (
                <div
                  key={person._id}
                  style={{ display: "flex", gap: 5, alignItems: "center", padding: "3px 0" }}
                >
                  <Avatar name={person.displayName} url={person.avatarUrl} size={28} />
                  <Link to={`/profile/${person.handle}`}>{person.displayName}</Link>
                  <Btn
                    small
                    disabled={busy}
                    onClick={() =>
                      run(() => unblock({ profileId: person._id }), "Member unblocked.")
                    }
                  >
                    unblock
                  </Btn>
                </div>
              ))
            )}
          </Box>
        </div>

        <div style={{ flex: "0 1 260px", minWidth: 230 }}>
          <Box title="Profile picture">
            <div style={{ textAlign: "center", marginBottom: 5 }}>
              <Avatar
                name={profile.displayName}
                url={profile.avatarUrl}
                size={120}
              />
            </div>
            <input
              ref={avatarInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp"
              disabled={uploading !== null}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload("avatar", file);
              }}
            />
            {uploading === "avatar" ? (
              <div className="retro-meta">
                Uploading… {uploadPercent ?? 0}%
              </div>
            ) : null}
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              Square pictures look best. Uploads go to this site's own storage.
            </p>
          </Box>

          <Box title="Banner image">
            {profile.bannerUrl ? (
              <img
                src={profile.bannerUrl}
                alt="Your banner"
                style={{
                  width: "100%",
                  border: "1px solid var(--site-border, #6699cc)",
                  marginBottom: 4,
                }}
              />
            ) : (
              <div className="retro-meta">No banner yet.</div>
            )}
            <input
              ref={bannerInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp"
              disabled={uploading !== null}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload("banner", file);
              }}
            />
            {uploading === "banner" ? (
              <div className="retro-meta">
                Uploading… {uploadPercent ?? 0}%
              </div>
            ) : null}
            {profile.bannerUrl ? (
              <div style={{ marginTop: 4 }}>
                <Btn
                  small
                  disabled={busy || uploading !== null}
                  onClick={() =>
                    void run(
                      () => clearBanner({}),
                      "Banner removed from your profile and your layout.",
                    )
                  }
                >
                  remove banner
                </Btn>
              </div>
            ) : null}
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              PNG, JPG, WebP or GIF, up to 8 MB. Wide images (about 4:1) look
              best. The banner is saved to your profile and used by your layout
              straight away.
            </p>
          </Box>

          <Box title="My layouts">
            <BtnLink to="/me" small>
              Manage my layouts
            </BtnLink>{" "}
            <BtnLink to="/themes" small>
              Gallery
            </BtnLink>
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              Published layouts appear on your creator page so people can find
              everything you made.
            </p>
          </Box>

          <Box title="Community moderation">
            <p style={{ marginTop: 0 }} className="retro-meta">
              Reports about profiles, layouts, comments and posts go to a shared
              queue. Any signed-in member can review and close one.
            </p>
            <BtnLink to="/moderation" small>
              Open the report queue
            </BtnLink>
          </Box>

          <Box title="Delete my account">
            <p style={{ marginTop: 0 }} className="retro-meta">
              This removes your profile, comments, mail, layouts and friendships.
              It cannot be undone.
            </p>
            <TextInput
              value={confirmText}
              onChange={(event) => setConfirmText(event.target.value)}
              placeholder="type DELETE to confirm"
              style={{ width: "100%", marginBottom: 4 }}
            />
            <Btn
              small
              disabled={busy || confirmText.trim().toUpperCase() !== "DELETE"}
              onClick={() => {
                if (!window.confirm("Delete your account and everything on it?")) return;
                void run(async () => {
                  await deleteAccount({ confirm: confirmText });
                  await session.signOut();
                  navigate("/");
                }, "Account deleted.");
              }}
            >
              Delete forever
            </Btn>
          </Box>
        </div>
      </div>
    </div>
  );
}
