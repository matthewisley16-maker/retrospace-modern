import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ProfileBoard } from "@/components/ProfileBoard";
import { ThemeGallery } from "@/components/ThemeGallery";
import type { Track } from "@/components/MusicPlayer";
import { profileTracks } from "@/lib/profileSong";
import { TextEditBar } from "@/components/TextEditBar";
import { Btn, BtnLink, Field, Notice, Select, TextInput } from "@/components/retro";
import {
  FONT_CHOICES,
  MUSIC_SKINS,
  PRESETS,
  applyPresetSettings,
  presetById,
  buildThemeCss,
  defaultSettings,
  mergeSettings,
  normalizeSettings,
  type ThemeSettings,
} from "@/convex/lib/themeCore";
import { imageFileProblem, uploadToStorage } from "@/lib/upload";
import { profilePatch, type TextTarget } from "@/lib/editableText";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";

/**
 * The visual Theme section on /themes.
 *
 * Everything here is a picture or a control: the member sees their own profile
 * laid out with the settings they are choosing, and nothing raw (no HTML, no
 * CSS) is ever shown. The advanced code editor stays in /editor under "code".
 *
 * The preview is live, so clicking a piece of text opens the same inline editor
 * the full editor uses: profile text saves to the profile, banner words and the
 * custom box save with the theme.
 */

const COLOUR_ROWS: {
  label: string;
  group: "colors" | "background";
  key: string;
}[] = [
  { label: "Page background", group: "background", key: "color" },
  { label: "Body text", group: "colors", key: "text" },
  { label: "Headings", group: "colors", key: "heading" },
  { label: "Links", group: "colors", key: "link" },
  { label: "Link hover", group: "colors", key: "linkHover" },
  { label: "Box background", group: "colors", key: "boxBg" },
  { label: "Box border", group: "colors", key: "boxBorder" },
  { label: "Header bar", group: "colors", key: "headerFrom" },
  { label: "Header bar (end)", group: "colors", key: "headerTo" },
  { label: "Header text", group: "colors", key: "headerText" },
  { label: "Accent (tabs, player)", group: "colors", key: "accent" },
  { label: "Second accent", group: "colors", key: "accent2" },
];

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const isHex = /^#[0-9a-f]{6}$/i.test(value);
  return (
    <label className="theme-studio-colour">
      <input
        type="color"
        value={isHex ? value : "#000000"}
        onChange={(event) => onChange(event.target.value)}
        style={{ width: 30, height: 22, padding: 0, border: "1px solid #999" }}
        aria-label={label}
      />
      <span className="theme-studio-colour-label">{label}</span>
      <TextInput
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={{ width: 108 }}
        aria-label={`${label} value`}
      />
    </label>
  );
}

/** A picture slot: pick one of the member's own pictures, paste a link, or upload. */
function PicturePicker({
  label,
  hint,
  value,
  choices,
  busy,
  onChange,
  onUpload,
}: {
  label: string;
  hint?: string;
  value: string;
  choices: { label: string; url: string }[];
  busy?: boolean;
  onChange: (url: string) => void;
  onUpload: (file: File) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <Field label={label} hint={hint}>
      <div style={{ display: "flex", gap: 3, flexWrap: "wrap", marginBottom: 3 }}>
        <Btn small onClick={() => onChange("")} aria-pressed={!value}>
          none
        </Btn>
        {choices.map((choice) => (
          <button
            key={choice.url}
            type="button"
            className={`theme-studio-thumb ${value === choice.url ? "theme-studio-thumb-on" : ""}`}
            onClick={() => onChange(choice.url)}
            title={choice.label}
            aria-pressed={value === choice.url}
          >
            <img src={choice.url} alt={choice.label} />
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
        <TextInput
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://…/picture.gif"
          style={{ minWidth: 150, flex: "1 1 150px" }}
          aria-label={`${label} link`}
        />
        <Btn small disabled={busy} onClick={() => fileInput.current?.click()}>
          {busy ? "uploading…" : "Upload"}
        </Btn>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onUpload(file);
          }}
        />
      </div>
    </Field>
  );
}

export function ThemeStudio() {
  const session = useSession();
  const navigate = useNavigate();
  const profile = useQuery(api.profiles.current);
  const friendsData = useQuery(api.friends.list, {});
  const saveTheme = useMutation(api.profiles.saveTheme);
  const updateProfile = useMutation(api.profiles.update);
  const resetTheme = useMutation(api.profiles.resetTheme);
  const generateUploadUrl = useMutation(api.profiles.generateUploadUrl);
  const uploadImage = useMutation(api.profiles.uploadImage);
  const { busy, error, ok, run, setError } = useSubmit();

  // what is saved on the profile is the starting point; edits live beside it
  // so a reactive re-read of the record can never wipe out a change in progress
  const saved = (() => {
    let base = normalizeSettings(profile?.settings ?? defaultSettings());
    // a banner uploaded from account settings is part of how the public page
    // looks, so the preview starts from the same picture visitors see
    if (!base.banner.imageUrl && profile?.bannerUrl) {
      base = { ...base, banner: { ...base.banner, imageUrl: profile.bannerUrl } };
    }
    return base;
  })();

  const [edits, setEdits] = useState<ThemeSettings | null>(null);
  const [history, setHistory] = useState<ThemeSettings[]>([]);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState<"background" | "banner" | null>(null);
  // clicking text in the preview edits it here, exactly like the full editor
  const [textEdit, setTextEdit] = useState<{
    target: TextTarget;
    value: string;
    /** the unsaved settings at the moment it was opened, restored on cancel */
    originalEdits: ThemeSettings | null;
    saving: boolean;
    error: string | null;
  } | null>(null);

  const current = edits ?? saved;

  function apply(patch: Partial<ThemeSettings> | ((s: ThemeSettings) => ThemeSettings)) {
    const next =
      typeof patch === "function" ? patch(current) : mergeSettings(current, patch);
    setHistory((stack) => [...stack.slice(-24), current]);
    // keep the draft exactly as typed: normalising on every keystroke would
    // snap a half-typed hex colour back to a default mid-edit
    setEdits(next);
    setDirty(true);
    setError("");
  }

  /* ---------------- click-to-edit text in the preview ---------------- */

  function currentText(target: TextTarget): string {
    if (target.kind === "profile") {
      const row = profile as unknown as Record<string, unknown> | null;
      return String(row?.[target.field] ?? "");
    }
    return target.field === "banner.title" ? current.banner.title : current.customHtml;
  }

  function openTextEdit(target: TextTarget) {
    setError("");
    setTextEdit({
      target,
      value: currentText(target),
      originalEdits: edits,
      saving: false,
      error: null,
    });
  }

  function changeText(value: string) {
    const edit = textEdit;
    setTextEdit((open) => (open ? { ...open, value, error: null } : open));
    if (!edit || edit.target.kind !== "layout") return;
    // banner words and the custom box are part of the theme, so the preview
    // follows every keystroke — the member sees the words land before saving
    const field = edit.target.field;
    setEdits((base) => {
      const start = base ?? saved;
      return field === "banner.title"
        ? { ...start, banner: { ...start.banner, title: value } }
        : { ...start, customHtml: value };
    });
    setDirty(true);
  }

  function cancelTextEdit() {
    const edit = textEdit;
    if (edit?.target.kind === "layout") {
      setEdits(edit.originalEdits);
      setDirty(edit.originalEdits !== null);
      setError("");
    }
    setTextEdit(null);
  }

  async function saveTextEdit() {
    const edit = textEdit;
    if (!edit) return;
    setTextEdit({ ...edit, saving: true, error: null });
    try {
      if (edit.target.kind === "profile") {
        await updateProfile(profilePatch(edit.target.field, edit.value));
      } else {
        // one authoritative store for layout text: the profile's theme settings
        const start = edits ?? saved;
        const next = normalizeSettings(
          edit.target.field === "banner.title"
            ? { ...start, banner: { ...start.banner, title: edit.value } }
            : { ...start, customHtml: edit.value },
        );
        await saveTheme({ settings: next });
        setEdits(next);
        setDirty(false);
        setHistory([]);
      }
      setTextEdit(null);
    } catch (cause) {
      setTextEdit((open) =>
        open
          ? {
              ...open,
              saving: false,
              error:
                cause instanceof Error
                  ? cause.message
                  : "That text could not be saved.",
            }
          : open,
      );
    }
  }

  const choices = useMemo(() => {
    const seen = new Map<string, string>();
    const add = (url?: string, label?: string) => {
      if (url && !seen.has(url)) seen.set(url, label || "my picture");
    };
    add(profile?.avatarUrl, "my profile photo");
    add(profile?.bannerUrl, "my banner");
    add(profile?.settings?.banner.imageUrl, "saved banner");
    add(profile?.settings?.background.imageUrl, "saved background");
    return [...seen].map(([url, label]) => ({ url, label }));
  }, [profile]);

  const css = buildThemeCss(current, current.advancedCss);

  // the studio preview and the published page share one rule for the song
  const tracks: Track[] = profileTracks(profile?.profileSong);
  const top8 = (friendsData?.top8 ?? []).map((row) => ({
    name: row.profile.displayName,
    handle: row.profile.handle,
    avatarUrl: row.profile.avatarUrl,
  }));

  async function upload(kind: "background" | "banner", file: File) {
    const problem = imageFileProblem(file);
    if (problem) {
      setError(problem);
      return;
    }
    setUploading(kind);
    setError("");
    try {
      const postUrl = await generateUploadUrl({});
      const storageId = (await uploadToStorage(postUrl, file)) as Id<"_storage">;
      const url = await uploadImage({ storageId });
      apply(
        kind === "background"
          ? (base) => ({
              ...base,
              background: {
                ...base.background,
                imageUrl: url,
                size: "cover",
                repeat: "no-repeat",
              },
            })
          : (base) => ({ ...base, banner: { ...base.banner, imageUrl: url } }),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That upload did not work.");
    } finally {
      setUploading(null);
    }
  }

  if (!session.isAuthenticated) {
    // Visitors can still browse, search and preview the whole catalogue — only
    // applying it needs an account, so the gallery is never hidden behind a
    // blank section.
    return (
      <div className="theme-studio">
        <div className="theme-studio-head">
          <div>
            <h2 style={{ margin: 0 }}>Profile themes</h2>
            <p className="retro-meta" style={{ margin: 0 }}>
              Search all {PRESETS.length} looks and preview any of them. Log in
              to save one to your own page.
            </p>
          </div>
          <BtnLink to="/login?returnTo=/themes" variant="primary" small>
            Log in to apply
          </BtnLink>
        </div>
        <ThemeGallery
          applyLabel="Log in to apply"
          onApply={() => navigate("/login?returnTo=/themes")}
          applyNotice={() => "Log in to save this theme to your profile."}
        />
      </div>
    );
  }
  if (profile === null) {
    return (
      <p className="retro-meta" style={{ margin: "0 0 8px" }}>
        Create a profile first — then every theme here is yours to use.
      </p>
    );
  }
  if (!profile) {
    return (
      <p className="retro-meta" style={{ margin: "0 0 8px" }}>
        Loading your theme…
      </p>
    );
  }

  // the preview always shows the member's real text; while a profile field is
  // being typed it shows the in-progress value so the page never lags behind
  const boardProfile = {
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
    favoriteMusic: profile.favoriteMusic,
    favoriteMovies: profile.favoriteMovies,
    favoriteTv: profile.favoriteTv,
    favoriteBooks: profile.favoriteBooks,
    heroes: profile.heroes,
    songTitle: profile.songTitle,
    songArtist: profile.songArtist,
    profileViews: profile.profileViews ?? 0,
    createdAt: profile.createdAt,
    lastActiveAt: profile.lastActiveAt,
    scene: profile.scene,
    showOnlineStatus: profile.privacy?.showOnlineStatus ?? true,
  };
  if (textEdit?.target.kind === "profile") {
    (boardProfile as unknown as Record<string, unknown>)[textEdit.target.field] =
      textEdit.value;
  }

  return (
    <div className="theme-studio">
      <div className="theme-studio-head">
        <div>
          <h2 style={{ margin: 0 }}>Your theme</h2>
          <p className="retro-meta" style={{ margin: 0 }}>
            This is your real profile. Change anything below and the preview
            updates as you click — then save it.
          </p>
        </div>
        <div className="theme-studio-actions">
          {dirty ? <span className="theme-studio-dirty">unsaved changes</span> : null}
          <Btn
            small
            variant="primary"
            disabled={busy || !dirty}
            onClick={() =>
              void run(async () => {
                await saveTheme({ settings: current });
                setDirty(false);
                setHistory([]);
              }, "Saved — your profile now looks like the preview.")
            }
          >
            {busy ? "saving…" : "Save theme"}
          </Btn>
          <Btn
            small
            disabled={busy || !dirty}
            onClick={() => {
              setEdits(null);
              setDirty(false);
              setHistory([]);
              setError("");
            }}
          >
            Discard
          </Btn>
          <Btn
            small
            disabled={busy || history.length === 0}
            onClick={() => {
              const previous = history[history.length - 1];
              setHistory((stack) => stack.slice(0, -1));
              setEdits(previous);
              setDirty(true);
              setError("");
            }}
          >
            Undo
          </Btn>
        </div>
      </div>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice>{ok}</Notice> : null}

      <div className="retro-box theme-studio-gallery">
        <div className="retro-box-title">
          <span>Theme gallery</span>
          <span className="retro-meta">
            {presetById(current.design.presetId)?.name ?? "pick a look"}
          </span>
        </div>
        <div className="retro-box-body">
          <p className="retro-meta" style={{ marginTop: 0 }}>
            Search and filter the whole catalogue, preview any theme on a real
            sample profile, then apply it. Previewing never saves anything;
            Apply puts it on the preview until you press Save theme — Undo
            restores the previous look.
          </p>
          <ThemeGallery
            activePresetId={current.design.presetId}
            applyLabel="Apply"
            onApply={(preset) =>
              apply((base) => applyPresetSettings(base, preset))
            }
          />
        </div>
      </div>

      <div className="theme-studio-grid">
        <div className="theme-studio-controls">
          <div className="retro-box">
            <div className="retro-box-title">
              <span>Colours</span>
              <span className="retro-meta">pick</span>
            </div>
            <div className="retro-box-body">
              {COLOUR_ROWS.map((row) => (
                <ColorRow
                  key={`${row.group}.${row.key}`}
                  label={row.label}
                  value={
                    row.group === "background"
                      ? current.background.color
                      : (current.colors as unknown as Record<string, string>)[row.key]
                  }
                  onChange={(value) =>
                    apply((base) =>
                      row.group === "background"
                        ? { ...base, background: { ...base.background, color: value } }
                        : {
                            ...base,
                            colors: {
                              ...base.colors,
                              [row.key]: value,
                            } as ThemeSettings["colors"],
                          },
                    )
                  }
                />
              ))}
            </div>
          </div>

          <div className="retro-box">
            <div className="retro-box-title">
              <span>Text &amp; fonts</span>
            </div>
            <div className="retro-box-body">
              <Field label="Body font">
                <Select
                  value={current.fonts.body}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      fonts: { ...base.fonts, body: event.target.value },
                    }))
                  }
                >
                  {FONT_CHOICES.map((font) => (
                    <option key={font} value={font}>
                      {font.split(",")[0].replace(/'/g, "")}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Heading font">
                <Select
                  value={current.fonts.heading}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      fonts: { ...base.fonts, heading: event.target.value },
                    }))
                  }
                >
                  {FONT_CHOICES.map((font) => (
                    <option key={font} value={font}>
                      {font.split(",")[0].replace(/'/g, "")}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={`Text size — ${current.fonts.size}px`}>
                <input
                  type="range"
                  min={9}
                  max={18}
                  value={current.fonts.size}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      fonts: { ...base.fonts, size: Number(event.target.value) },
                    }))
                  }
                  style={{ width: "100%" }}
                  aria-label="Text size"
                />
              </Field>
            </div>
          </div>

          <div className="retro-box">
            <div className="retro-box-title">
              <span>Pictures</span>
            </div>
            <div className="retro-box-body">
              <PicturePicker
                label="Background picture"
                hint="shown behind the boxes"
                value={current.background.imageUrl}
                choices={choices}
                busy={uploading === "background"}
                onChange={(url) =>
                  apply((base) => ({
                    ...base,
                    background: { ...base.background, imageUrl: url },
                  }))
                }
                onUpload={(file) => void upload("background", file)}
              />
              <Field label="How the background repeats">
                <Select
                  value={current.background.repeat}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      background: {
                        ...base.background,
                        repeat: event.target.value as ThemeSettings["background"]["repeat"],
                      },
                    }))
                  }
                >
                  <option value="repeat">tile</option>
                  <option value="repeat-x">repeat sideways</option>
                  <option value="repeat-y">repeat up and down</option>
                  <option value="no-repeat">single picture</option>
                </Select>
              </Field>
              <PicturePicker
                label="Banner picture"
                hint="the strip at the top"
                value={current.banner.imageUrl}
                choices={choices}
                busy={uploading === "banner"}
                onChange={(url) =>
                  apply((base) => ({
                    ...base,
                    banner: { ...base.banner, imageUrl: url },
                  }))
                }
                onUpload={(file) => void upload("banner", file)}
              />
              <Field label={`Banner height — ${current.banner.height}px`}>
                <input
                  type="range"
                  min={60}
                  max={280}
                  step={10}
                  value={current.banner.height}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      banner: { ...base.banner, height: Number(event.target.value) },
                    }))
                  }
                  style={{ width: "100%" }}
                  aria-label="Banner height"
                />
              </Field>
              <Field label="Banner crop focus" hint="which part stays in view">
                <Select
                  value={current.banner.position ?? "center center"}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      banner: { ...base.banner, position: event.target.value },
                    }))
                  }
                >
                  {[
                    "left top",
                    "center top",
                    "right top",
                    "left center",
                    "center center",
                    "right center",
                    "left bottom",
                    "center bottom",
                    "right bottom",
                  ].map((position) => (
                    <option key={position} value={position}>
                      {position}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={`Banner zoom — ${current.banner.scale ?? 100}%`}>
                <input
                  type="range"
                  min={100}
                  max={200}
                  step={5}
                  value={current.banner.scale ?? 100}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      banner: { ...base.banner, scale: Number(event.target.value) },
                    }))
                  }
                  style={{ width: "100%" }}
                  aria-label="Banner zoom"
                />
              </Field>
              <Field label={`Profile photo size — ${current.profilePic.size}px`}>
                <input
                  type="range"
                  min={80}
                  max={260}
                  step={10}
                  value={current.profilePic.size}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      profilePic: {
                        ...base.profilePic,
                        size: Number(event.target.value),
                      },
                    }))
                  }
                  style={{ width: "100%" }}
                  aria-label="Profile photo size"
                />
              </Field>
            </div>
          </div>

          <div className="retro-box">
            <div className="retro-box-title">
              <span>Music player</span>
            </div>
            <div className="retro-box-body">
              <Field label="Player skin" hint="adopts the rest of the theme's colours">
                <Select
                  value={current.musicPlayer.skin}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      musicPlayer: {
                        ...base.musicPlayer,
                        skin: event.target.value as ThemeSettings["musicPlayer"]["skin"],
                      },
                    }))
                  }
                >
                  {MUSIC_SKINS.map((skin) => (
                    <option key={skin} value={skin}>
                      {skin}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Where it sits">
                <Select
                  value={current.musicPlayer.position}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      musicPlayer: {
                        ...base.musicPlayer,
                        position: event.target.value as ThemeSettings["musicPlayer"]["position"],
                      },
                    }))
                  }
                >
                  <option value="top">under my name</option>
                  <option value="left">left column</option>
                  <option value="right">right column</option>
                </Select>
              </Field>
              <label className="theme-studio-check">
                <input
                  type="checkbox"
                  checked={current.musicPlayer.controls}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      musicPlayer: {
                        ...base.musicPlayer,
                        controls: event.target.checked,
                      },
                    }))
                  }
                />
                show play, skip and volume controls
              </label>
              <p className="retro-meta" style={{ margin: "6px 0 0" }}>
                Your chosen song, artwork and playlist never change with a theme.
              </p>
            </div>
          </div>

          <div className="retro-box">
            <div className="retro-box-title">
              <span>Layout</span>
            </div>
            <div className="retro-box-body">
              <Field label="Banner text alignment">
                <Select
                  value={current.banner.align}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      banner: {
                        ...base.banner,
                        align: event.target.value as ThemeSettings["banner"]["align"],
                      },
                    }))
                  }
                >
                  <option value="left">left</option>
                  <option value="center">center</option>
                  <option value="right">right</option>
                </Select>
              </Field>
              <Field label="Columns">
                <Select
                  value={String(current.layout.columns)}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      layout: {
                        ...base.layout,
                        columns: Number(event.target.value) === 1 ? 1 : 2,
                      },
                    }))
                  }
                >
                  <option value="1">one column</option>
                  <option value="2">two columns</option>
                </Select>
              </Field>
              <label className="theme-studio-check">
                <input
                  type="checkbox"
                  checked={current.layout.showContactBox}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      layout: {
                        ...base.layout,
                        showContactBox: event.target.checked,
                      },
                    }))
                  }
                />
                show the contact box
              </label>
              <label className="theme-studio-check">
                <input
                  type="checkbox"
                  checked={current.layout.showMoodEmoticon}
                  onChange={(event) =>
                    apply((base) => ({
                      ...base,
                      layout: {
                        ...base.layout,
                        showMoodEmoticon: event.target.checked,
                      },
                    }))
                  }
                />
                show my mood
              </label>
              <p className="retro-meta" style={{ margin: "6px 0 0" }}>
                Drag boxes into a new order, pick decorations and upload more
                pictures in the{" "}
                <a href="/editor">full visual editor</a>.
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            <BtnLink to="/editor" small>
              Full visual editor
            </BtnLink>
            <Btn
              small
              disabled={busy}
              onClick={() => {
                if (
                  !window.confirm(
                    "Reset your theme to the classic default? Your pictures and profile details stay.",
                  )
                )
                  return;
                void run(async () => {
                  const fresh = await resetTheme({});
                  setEdits(normalizeSettings(fresh));
                  setDirty(false);
                  setHistory([]);
                }, "Back to the classic default.");
              }}
            >
              Reset to default
            </Btn>
          </div>
        </div>

        <div>
          <div className="theme-studio-preview-label retro-meta">
            What visitors see · click any words to change them
          </div>
          {textEdit ? (
            <TextEditBar
              draft={textEdit}
              onCancel={cancelTextEdit}
              onChange={changeText}
              onSave={() => void saveTextEdit()}
              actions={
                <BtnLink to="/editor" small>
                  full editor
                </BtnLink>
              }
            />
          ) : null}
          <div className="theme-studio-preview">
            <ProfileBoard
              profile={boardProfile}
              settings={current}
              css={css}
              tracks={tracks}
              top8={top8}
              friendsCount={friendsData?.friends.length ?? 0}
              hidePlayer={profile.profileSongHidden}
              onEditText={openTextEdit}
              editingText={textEdit?.target ?? null}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
