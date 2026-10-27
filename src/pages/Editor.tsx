import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ProfileBoard, type BoardProfile } from "@/components/ProfileBoard";
import { ProfileCodeStudio, type CodeTab, type ProfileAssetRow } from "@/components/ProfileCodeStudio";
import { ProfileImporter, type AppliedCode } from "@/components/ProfileImporter";
import { ThemeGallery } from "@/components/ThemeGallery";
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
import {
  FONT_CHOICES,
  MUSIC_SKINS,
  PRESETS,
  SECTION_KEYS,
  SECTION_LABELS,
  THEME_CATEGORIES,
  applyPresetSettings,
  buildThemeCss,
  defaultSettings,
  isResizableBoxKey,
  mergeSettings,
  normalizeSettings,
  settingsFromDescription,
  withMemberBoxSizes,
  type BoxSize,
  type Decoration,
  type ResizableBoxKey,
  type SectionKey,
  type ThemeSettings,
} from "@/convex/lib/themeCore";
import { ValueSlider as Slider } from "@/components/ValueSlider";
import { TextEditBar } from "@/components/TextEditBar";
import {
  profilePatch,
  textLabel,
  textPanel,
  type TextTarget,
} from "@/lib/editableText";
import { moveSection } from "@/lib/sectionOrder";
import { PIXEL_DECORATIONS, pixelDecorFor } from "@/lib/pixelDecor";
import type { Track } from "@/components/MusicPlayer";
import { profileTracks } from "@/lib/profileSong";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import {
  audioFileProblem,
  fontFileProblem,
  imageFileProblem,
  uploadToStorage,
} from "@/lib/upload";
import { useAction, useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

type ImageResult = {
  id: string;
  title: string;
  thumbnail: string;
  url: string;
  creator: string;
  creatorUrl: string;
  license: string;
  licenseUrl: string;
  source: string;
  sourceUrl: string;
};

type ChatEntry = {
  role: "you" | "designer";
  text: string;
  steps?: string[];
};

/** Where an uploaded picture should land in the layout. */
type PictureTarget = "background" | "banner" | "deco" | "avatar";

/**
 * A plain button that opens the file picker.
 *
 * Uploading is part of the visual editor: no URL, CSS or HTML required — pick
 * a file from the device and it is applied to the layout straight away.
 */
function UploadButton({
  label,
  busy,
  onPick,
  accept = "image/*",
}: {
  label: string;
  busy: boolean;
  onPick: (file: File) => void;
  accept?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <span style={{ display: "inline-flex", gap: 3, alignItems: "center" }}>
      <button
        type="button"
        className="retro-btn retro-btn-small"
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        {busy ? "uploading…" : label}
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        style={{ display: "none" }}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onPick(file);
          event.target.value = "";
        }}
      />
    </span>
  );
}

const PART_INFO: Record<string, { label: string; help: string; panel: Panel }> = {
  background: {
    label: "Background",
    help: "The colour and image behind everything.",
    panel: "background",
  },
  text: {
    label: "Body text",
    help: "Font, size and colour of your writing.",
    panel: "text",
  },
  header: {
    label: "Section headers",
    help: "The coloured bars on every box.",
    panel: "boxes",
  },
  banner: {
    label: "Banner",
    help: "The strip across the top of your page.",
    panel: "banner",
  },
  profilePic: {
    label: "Profile picture",
    help: "Size, shape and border of your photo.",
    panel: "banner",
  },
  musicPlayer: {
    label: "Music player",
    help: "Skin, position and label of your player.",
    panel: "music",
  },
  decoration: {
    label: "Decoration",
    help: "Emoji, glitter or image floating on your page.",
    panel: "decor",
  },
  contactBox: {
    label: "Contact box",
    help: "The box with your mood and friend actions.",
    panel: "layout",
  },
};

type Panel =
  | "start"
  | "presets"
  | "background"
  | "colors"
  | "text"
  | "boxes"
  | "banner"
  | "layout"
  | "music"
  | "decor"
  | "effects"
  | "images"
  | "css"
  | "html"
  | "ai";

/** The three ways to build a theme. They are separate doors into one room. */
type Mode = "easy" | "ai" | "code";

const MODES: { id: Mode; label: string; blurb: string }[] = [
  {
    id: "easy",
    label: "1 · Simple editor",
    blurb:
      "Buttons and sliders only. Pick a preset, change colours, upload pictures — no code at all.",
  },
  {
    id: "ai",
    label: "2 · AI designer",
    blurb:
      "Describe the look in plain English. The AI fills in the same controls you see in the simple editor.",
  },
  {
    id: "code",
    label: "3 · Code editor",
    blurb:
      "Write the CSS and your own HTML if you want to. It is cleaned and scoped to your profile.",
  },
];

const PANELS: { id: Panel; label: string; mode: Mode }[] = [
  { id: "start", label: "Start here", mode: "easy" },
  { id: "presets", label: "Presets", mode: "easy" },
  { id: "background", label: "Background", mode: "easy" },
  { id: "colors", label: "Colours", mode: "easy" },
  { id: "text", label: "Text & fonts", mode: "easy" },
  { id: "boxes", label: "Boxes", mode: "easy" },
  { id: "banner", label: "Banner & photo", mode: "easy" },
  { id: "layout", label: "Layout", mode: "easy" },
  { id: "music", label: "Music player", mode: "easy" },
  { id: "decor", label: "Decorations", mode: "easy" },
  { id: "effects", label: "Effects", mode: "easy" },
  { id: "images", label: "Find images", mode: "easy" },
  { id: "ai", label: "AI designer", mode: "ai" },
  { id: "css", label: "My CSS", mode: "code" },
  { id: "html", label: "My HTML", mode: "code" },
];

/** Which panel each mode opens on. */
const MODE_START: Record<Mode, Panel> = {
  easy: "start",
  ai: "ai",
  code: "css",
};

/**
 * Whether a background value is something an <img> can show.
 *
 * The same field holds uploaded photos, pasted links and the CSS gradients
 * presets use for their patterns, so the editor has to tell them apart before
 * putting the value in a picture tag.
 */
function backgroundIsPicture(value: string) {
  return /^(https?:|data:image\/|blob:|\/|\.{1,2}\/)/i.test(value.trim());
}

/**
 * The picture's own pixel size, measured in the browser before upload. The
 * editor uses it to show dimensions and to put real width/height attributes
 * on inserted <img> markup. A file the browser cannot decode simply uploads
 * without dimensions.
 */
async function measureImage(
  file: File,
): Promise<{ width?: number; height?: number }> {
  try {
    if (typeof createImageBitmap === "function") {
      const bitmap = await createImageBitmap(file);
      const size = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      return size;
    }
  } catch {
    // fall through to an <img> measurement
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      resolve({});
      URL.revokeObjectURL(url);
    };
    image.src = url;
  });
}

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
    <div style={{ display: "flex", gap: 4, alignItems: "center", marginBottom: 4 }}>
      <span style={{ width: 116, fontSize: 10 }}>{label}</span>
      <input
        type="color"
        value={isHex ? value : "#000000"}
        onChange={(event) => onChange(event.target.value)}
        style={{ width: 30, height: 20, padding: 0, border: "1px solid #999" }}
        aria-label={label}
      />
      <TextInput
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={{ width: 130 }}
      />
    </div>
  );
}

export default function Editor() {
  const session = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const themeParam = params.get("theme");
  const presetParam = params.get("preset");

  const profile = useQuery(api.profiles.current);
  const friends = useQuery(api.friends.list, {});
  const themeDoc = useQuery(
    api.themes.byId,
    themeParam ? { themeId: themeParam as Id<"themes"> } : "skip",
  );
  const updateProfile = useMutation(api.profiles.update);
  const saveTheme = useMutation(api.profiles.saveTheme);
  const resetTheme = useMutation(api.profiles.resetTheme);
  const createTheme = useMutation(api.themes.create);
  const updateTheme = useMutation(api.themes.update);
  const generateUploadUrl = useMutation(api.profiles.generateUploadUrl);
  const uploadImage = useMutation(api.profiles.uploadImage);
  const setAvatarFromStorage = useMutation(api.profiles.setAvatarFromStorage);
  const setBannerFromStorage = useMutation(api.profiles.setBannerFromStorage);
  const clearBanner = useMutation(api.profiles.clearBanner);
  const setBackgroundFromStorage = useMutation(api.profiles.setBackgroundFromStorage);
  const clearBackground = useMutation(api.profiles.clearBackground);
  const addPlaylistTrack = useMutation(api.profiles.addPlaylistTrack);
  const setProfileSong = useMutation(api.profiles.setProfileSong);
  const clearProfileSong = useMutation(api.profiles.clearProfileSong);
  const myThemes = useQuery(api.themes.mine);
  const profileAssets = useQuery(api.profileAssets.list);
  const registerAsset = useMutation(api.profileAssets.register);
  const removeAsset = useMutation(api.profileAssets.remove);

  const generateTheme = useAction(api.ai.generateTheme);
  const assistant = useAction(api.ai.assistant);
  const searchImages = useAction(api.images.search);
  const searchGoogleImages = useAction(api.images.searchGoogle);
  const searchCommonsImages = useAction(api.images.searchCommons);
  const imageProviders = useAction(api.images.providers);
  const resolveLink = useAction(api.images.resolveLink);
  const aiStatus = useAction(api.ai.status);

  const { busy, error, ok, run, setError, setOk } = useSubmit();

  const [draft, setDraft] = useState<ThemeSettings>(defaultSettings);
  const [history, setHistory] = useState<ThemeSettings[]>([]);
  const [future, setFuture] = useState<ThemeSettings[]>([]);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<Panel>("start");
  // the mode is derived from the panel: every panel belongs to exactly one
  // mode, so opening a panel (from a preview click, a shortcut or the mode
  // buttons) always lands you in the right mode
  const editMode: Mode = PANELS.find((entry) => entry.id === panel)?.mode ?? "easy";
  const modeInfo = MODES.find((entry) => entry.id === editMode) ?? MODES[0];
  const [selected, setSelected] = useState<string | null>(null);
  // click-to-edit text: what the member clicked, the value being typed and the
  // saved value we would restore if they cancel
  const [textEdit, setTextEdit] = useState<{
    target: TextTarget;
    value: string;
    originalSettings: ThemeSettings;
    saving: boolean;
    error: string | null;
  } | null>(null);
  const [cssText, setCssText] = useState("");
  const [htmlText, setHtmlText] = useState("");
  const [jsText, setJsText] = useState("");
  const [codeTab, setCodeTab] = useState<CodeTab>("css");
  // code is compiled into the preview a beat after typing stops, so a long
  // stylesheet never makes the editor feel sticky
  const [previewCode, setPreviewCode] = useState({ html: "", css: "", js: "" });
  // an imported design the member wants to look at without changing their
  // published profile; cleared as soon as they apply or dismiss it
  const [projectPreview, setProjectPreview] = useState<AppliedCode | null>(null);
  const [importerOpen, setImporterOpen] = useState(false);
  const [restoreReady, setRestoreReady] = useState(() => {
    try {
      return Boolean(
        window.localStorage.getItem(
          `freeretrospace:profile-restore:${profile?.handle ?? "guest"}`,
        ),
      );
    } catch {
      return false;
    }
  });
  const [codeUpload, setCodeUpload] = useState<{
    kind: "image" | "font";
    percent: number;
  } | null>(null);
  // desktop / tablet / phone probe widths for the live preview
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  // the editor column can be dragged wider when a big stylesheet is open
  const [panelWidth, setPanelWidth] = useState(() => {
    try {
      const stored = Number(window.localStorage.getItem("freeretrospace:editor-panel-width"));
      return Number.isFinite(stored) ? Math.min(760, Math.max(300, stored)) : 380;
    } catch {
      return 380;
    }
  });
  const layoutRef = useRef<HTMLDivElement>(null);
  const draggingPanel = useRef(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [aiOn, setAiOn] = useState<boolean | null>(null);

  // AI assistant state
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<"do" | "teach" | "show" | "code">("do");
  const [chat, setChat] = useState<ChatEntry[]>([]);
  const [thinking, setThinking] = useState(false);
  const [pickedImages, setPickedImages] = useState<string[]>([]);

  // image search state
  const [imageTerm, setImageTerm] = useState("glitter background");
  const [imageResults, setImageResults] = useState<ImageResult[] | null>(null);
  const [imageTarget, setImageTarget] = useState<"background" | "banner" | "deco">(
    "background",
  );
  const [urlInput, setUrlInput] = useState("");
  const [imageSource, setImageSource] = useState<
    "openverse" | "commons" | "google" | "links"
  >("openverse");
  const [providerInfo, setProviderInfo] = useState<{
    google: boolean;
    requiredEnv: { google: string[] };
  } | null>(null);

  // publish state
  const [themeName, setThemeName] = useState("My layout");
  const [themeDescription, setThemeDescription] = useState("");
  const [themeCategory, setThemeCategory] = useState<string>("emo");
  const [themeTags, setThemeTags] = useState("");

  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  // set when the member pressed "change picture" on an existing decoration, so
  // the next picture chosen replaces it instead of adding another one
  const [replaceDecoId, setReplaceDecoId] = useState<string | null>(null);
  const [songBusy, setSongBusy] = useState(false);
  const [songPercent, setSongPercent] = useState<number | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  // pictures the member chose, with whatever the source told us about them —
  // saved with the layout so the credit travels with it
  const [mediaCredits, setMediaCredits] = useState<
    {
      url: string;
      title: string;
      creator: string;
      license: string;
      licenseUrl: string;
      sourceUrl: string;
    }[]
  >([]);

  useEffect(() => {
    if (ready || profile === undefined) return;
    if (themeParam && themeDoc === undefined) return;
    let base = normalizeSettings(profile?.settings ?? defaultSettings());
    if (themeParam && themeDoc) {
      // opening a layout to try it keeps the sizes this member already dragged
      base = withMemberBoxSizes(
        normalizeSettings(themeDoc.theme.settings),
        profile?.settings,
      );
      setThemeName(
        profile?.themeId === themeParam ? themeDoc.theme.name : `${themeDoc.theme.name} (my copy)`,
      );
      setThemeDescription(themeDoc.theme.description);
      setThemeCategory(themeDoc.theme.category);
      setThemeTags(themeDoc.theme.tags.join(", "));
    } else if (presetParam) {
      const preset = PRESETS.find((entry) => entry.id === presetParam);
      if (preset) {
        base = applyPresetSettings(base, preset);
        setThemeName(preset.name);
        setThemeDescription(preset.description);
        setThemeCategory(preset.category);
        setThemeTags(preset.tags.join(", "));
      }
    }
    // a banner uploaded from account settings lives on the profile, so show it
    // in the preview even when the saved layout has no banner picture yet
    if (!base.banner.imageUrl && profile?.bannerUrl) {
      base = {
        ...base,
        banner: { ...base.banner, imageUrl: profile.bannerUrl },
      };
    }
    setDraft(base);
    setCssText(base.advancedCss);
    setHtmlText(base.customHtml ?? "");
    setJsText(base.customJs ?? "");
    setReady(true);
    void aiStatus({})
      .then((status) => setAiOn(status.configured))
      .catch(() => setAiOn(false));
    void imageProviders({})
      .then((info) =>
        setProviderInfo({ google: info.google, requiredEnv: info.requiredEnv }),
      )
      .catch(() => setProviderInfo({ google: false, requiredEnv: { google: [] } }));
  }, [ready, profile, themeParam, themeDoc, presetParam, aiStatus, imageProviders]);

  // what the preview and the published page are built from: the saved layout
  // plus the code currently in the editors. Typing is live; nothing is saved
  // until the member presses Save.
  useEffect(() => {
    const timer = window.setTimeout(
      () => setPreviewCode({ html: htmlText, css: cssText, js: jsText }),
      220,
    );
    return () => window.clearTimeout(timer);
  }, [htmlText, cssText, jsText]);

  const previewSettings = useMemo<ThemeSettings>(() => {
    const code = projectPreview ?? previewCode;
    return {
      ...draft,
      customHtml: code.html,
      advancedCss: code.css,
      customJs: code.js,
    };
  }, [draft, previewCode, projectPreview]);
  const css = useMemo(
    () => buildThemeCss(previewSettings, previewSettings.advancedCss),
    [previewSettings],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "freeretrospace:editor-panel-width",
        String(panelWidth),
      );
    } catch {
      // private mode: the editor still works, the width just is not remembered
    }
  }, [panelWidth]);

  useEffect(() => {
    function move(event: PointerEvent) {
      if (!draggingPanel.current) return;
      const bounds = layoutRef.current?.getBoundingClientRect();
      if (!bounds) return;
      const widest = Math.min(760, Math.max(300, bounds.width - 320));
      setPanelWidth(Math.min(widest, Math.max(300, event.clientX - bounds.left)));
    }
    function release() {
      if (!draggingPanel.current) return;
      draggingPanel.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  /**
   * Pictures this member already put on the site: their own uploads (profile
   * picture, banner, background, decorations), pictures used by layouts they
   * made, and anything picked in this session. One picker, no second library.
   */
  const myPictures = useMemo(() => {
    const urls: string[] = [];
    const add = (value?: string) => {
      if (value && value.startsWith("https://") && !urls.includes(value)) urls.push(value);
    };
    add(profile?.avatarUrl);
    add(profile?.bannerUrl);
    const stored = profile?.themeSettings;
    if (stored) {
      add(stored.background.imageUrl);
      add(stored.banner.imageUrl);
      for (const decoration of stored.decorations) {
        if (decoration.kind === "image") add(decoration.value);
      }
    }
    for (const theme of myThemes?.themes ?? []) {
      add(theme.preview.background.imageUrl);
      add(theme.preview.banner.imageUrl);
      for (const decoration of theme.preview.decorations) {
        if (decoration.kind === "image") add(decoration.value);
      }
    }
    for (const url of pickedImages) add(url);
    return urls.slice(0, 24);
  }, [profile, myThemes, pickedImages]);

  const sample: BoardProfile = {
    displayName: profile?.displayName ?? "Vesper Kane",
    handle: profile?.handle ?? "xX_vampireheart_Xx",
    moodEmoticon: profile?.moodEmoticon ?? ":( ",
    headline: profile?.headline ?? "~*~ this is a sample profile ~*~",
    location: profile?.location ?? "Salem, MA",
    age: profile?.age ?? 19,
    gender: profile?.gender,
    avatarUrl: profile?.avatarUrl,
    bio:
      profile?.bio ||
      "This is how your page will look. Everything you change on the left updates this preview immediately — colours, fonts, the banner, the tiles behind it.",
    whoIdLikeToMeet:
      profile?.whoIdLikeToMeet ??
      "People who still burn CDs for their friends.",
    interests: profile?.interests ?? "mix CDs · concert posters · graveyards in the rain",
    favoriteMusic: profile?.favoriteMusic ?? "My Chemical Romance, Brand New, Thursday",
    favoriteMovies: profile?.favoriteMovies ?? "The Crow, Donnie Darko",
    favoriteTv: profile?.favoriteTv ?? "Buffy, The OC",
    favoriteBooks: profile?.favoriteBooks ?? "Perks of Being a Wallflower",
    heroes: profile?.heroes ?? "my cousin who took me to my first show",
    songTitle: profile?.songTitle ?? "Helena",
    songArtist: profile?.songArtist ?? "My Chemical Romance",
    profileViews: profile?.profileViews ?? 4218,
    createdAt: profile?.createdAt ?? Date.now(),
    lastActiveAt: Date.now(),
    scene: profile?.scene ?? "emo",
  };

  // typing in a profile text field shows up in the preview before it is saved
  if (textEdit?.target.kind === "profile") {
    (sample as unknown as Record<string, unknown>)[textEdit.target.field] = textEdit.value;
  }

  const top8 = (friends?.top8 ?? []).map((row) => ({
    name: row.profile.displayName,
    handle: row.profile.handle,
    avatarUrl: row.profile.avatarUrl,
  }));

  // the preview shows the member's own uploaded song, exactly like the
  // published page — same helper, so the two can never disagree
  const songTracks: Track[] = profileTracks(profile?.profileSong);

  function apply(updater: (settings: ThemeSettings) => ThemeSettings) {
    const next = normalizeSettings(updater(draft));
    setHistory((current) => [...current.slice(-40), draft]);
    setFuture([]);
    setDraft(next);
  }

  // Dragging a slider fires dozens of changes. The preview follows every one of
  // them, but undo steps back over the whole gesture instead of one tick.
  const sliderBurst = useRef(0);

  function slideBackground(patch: Partial<ThemeSettings["background"]>) {
    const now = Date.now();
    const freshGesture = now - sliderBurst.current > 700;
    sliderBurst.current = now;
    const next = normalizeSettings({
      ...draft,
      background: { ...draft.background, ...patch },
    });
    if (freshGesture) setHistory((current) => [...current.slice(-40), draft]);
    setFuture([]);
    setDraft(next);
  }

  /** Back to the stock background sizing, keeping the picture itself. */
  function resetBackgroundSizing() {
    const stock = defaultSettings().background;
    sliderBurst.current = 0;
    apply((settings) => ({
      ...settings,
      background: {
        ...settings.background,
        size: stock.size,
        width: stock.width,
        height: stock.height,
        posX: stock.posX,
        posY: stock.posY,
      },
    }));
  }

  function undo() {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory(history.slice(0, -1));
    setFuture([draft, ...future].slice(0, 40));
    setDraft(previous);
    setCssText(previous.advancedCss);
    setHtmlText(previous.customHtml ?? "");
    setJsText(previous.customJs ?? "");
    setProjectPreview(null);
  }

  function redo() {
    const next = future[0];
    if (!next) return;
    setFuture(future.slice(1));
    setHistory([...history, draft]);
    setDraft(next);
    setCssText(next.advancedCss);
    setHtmlText(next.customHtml ?? "");
    setJsText(next.customJs ?? "");
    setProjectPreview(null);
  }

  function selectPart(part: string) {
    setSelected(part);
    const info = PART_INFO[part];
    if (info) {
      setPanel(info.panel);
      return;
    }
    if ((SECTION_KEYS as readonly string[]).includes(part)) {
      setPanel("layout");
    }
  }

  /* --------------------------- drag-to-resize --------------------------- */

  // The layout as it was when the current resize gesture began. Every pointer
  // move updates the preview, but undo should step back over the whole drag,
  // not over one pixel of it.
  const resizeBase = useRef<ThemeSettings | null>(null);

  function resizeBox(
    key: ResizableBoxKey,
    size: BoxSize,
    phase: "start" | "move" | "end" | "cancel",
  ) {
    if (phase === "start") {
      resizeBase.current = draft;
      return;
    }
    if (phase === "cancel") {
      const before = resizeBase.current;
      resizeBase.current = null;
      if (before) setDraft(before);
      return;
    }
    const withSize = (current: ThemeSettings) =>
      normalizeSettings({
        ...current,
        layout: {
          ...current.layout,
          sizes: { ...current.layout.sizes, [key]: size },
        },
      });
    if (phase === "end") {
      const before = resizeBase.current;
      resizeBase.current = null;
      const after = withSize(draft);
      setDraft((current) => withSize(current));
      // a click on a handle that never moved is not an edit
      if (
        before &&
        JSON.stringify(before.layout.sizes[key] ?? null) !==
          JSON.stringify(after.layout.sizes[key] ?? null)
      ) {
        setHistory((current) => [...current.slice(-40), before]);
        setFuture([]);
      }
      return;
    }
    setDraft(withSize);
  }

  /** Puts one box back to the proportions its theme gave it. */
  function resetBoxSize(key: ResizableBoxKey) {
    apply((settings) => {
      const sizes = { ...settings.layout.sizes };
      delete sizes[key];
      return { ...settings, layout: { ...settings.layout, sizes } };
    });
  }

  /**
   * Drag-and-drop section order. Only `layout.order` changes, so colours, text,
   * pictures and decorations stay attached to the section they belong to.
   */
  function reorderSection(
    from: SectionKey,
    to: SectionKey,
    place: "before" | "after",
  ) {
    if (from === to) return;
    apply((settings) => ({
      ...settings,
      layout: {
        ...settings.layout,
        order: moveSection(settings.layout.order, from, to, place),
      },
    }));
  }

  /* --------------------- click-to-edit text in the preview --------------------- */

  function currentText(target: TextTarget): string {
    if (target.kind === "profile") {
      const row = profile as unknown as Record<string, unknown> | undefined;
      return String(row?.[target.field] ?? "");
    }
    return target.field === "banner.title" ? draft.banner.title : htmlText;
  }

  function openTextEdit(target: TextTarget) {
    setError(null);
    setOk(null);
    setSelected(null);
    setHistory((current) => [...current.slice(-40), draft]);
    setFuture([]);
    setTextEdit({
      target,
      value: currentText(target),
      originalSettings: draft,
      saving: false,
      error: null,
    });
  }

  function changeText(value: string) {
    const edit = textEdit;
    setTextEdit((current) => (current ? { ...current, value, error: null } : current));
    if (!edit || edit.target.kind !== "layout") return;
    const field = edit.target.field;
    // layout text is part of the theme, so the preview follows every keystroke
    if (field === "customHtml") setHtmlText(value);
    setDraft((current) =>
      normalizeSettings(
        field === "banner.title"
          ? { ...current, banner: { ...current.banner, title: value } }
          : { ...current, customHtml: value },
      ),
    );
  }

  function cancelTextEdit() {
    if (textEdit?.target.kind === "layout") {
      setDraft(textEdit.originalSettings);
      if (textEdit.target.field === "customHtml") {
        setHtmlText(textEdit.originalSettings.customHtml);
      }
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
        const next: ThemeSettings =
          edit.target.field === "banner.title"
            ? { ...draft, banner: { ...draft.banner, title: edit.value } }
            : { ...draft, customHtml: edit.value };
        await saveTheme({
          settings: {
            ...next,
            customHtml: edit.target.field === "customHtml" ? edit.value : htmlText,
            customJs: jsText,
          },
          customCss: cssText,
        });
        if (edit.target.field === "customHtml") setHtmlText(edit.value);
        setSavedAt(Date.now());
      }
      setTextEdit(null);
      setOk(`${textLabel(edit.target)} saved — visitors see it too.`);
    } catch (err) {
      setTextEdit((current) =>
        current
          ? {
              ...current,
              saving: false,
              error:
                err instanceof Error ? err.message : "That text could not be saved.",
            }
          : current,
      );
    }
  }

  async function askAi(text: string) {
    if (!text.trim() || thinking) return;
    setChat((current) => [...current, { role: "you", text }]);
    setThinking(true);
    setError(null);
    try {
      if (/^(generate|make|create|give me|design|build|i want)/i.test(text) && chat.length === 0) {
        const result = await generateTheme({
          prompt: text,
          images: pickedImages.length ? pickedImages : undefined,
          base: draft,
          category: themeCategory,
        });
        setHistory((current) => [...current, draft]);
        setFuture([]);
        setDraft(normalizeSettings(result.settings));
        setCssText(result.settings.advancedCss ?? "");
        setHtmlText(result.settings.customHtml ?? "");
        setJsText(result.settings.customJs ?? jsText);
        setThemeName(result.name);
        setThemeDescription(result.description);
        setThemeCategory(result.category);
        setThemeTags(result.tags.join(", "));
        setChat((current) => [...current, { role: "designer", text: result.reply }]);
      } else {
        const result = await assistant({ prompt: text, mode, base: draft });
        if (result.settings) {
          setHistory((current) => [...current, draft]);
          setFuture([]);
          setDraft(normalizeSettings(result.settings));
          setHtmlText(result.settings.customHtml ?? "");
          setJsText(result.settings.customJs ?? jsText);
          if (mode === "code") setCssText(result.settings.advancedCss ?? "");
        }
        setChat((current) => [
          ...current,
          { role: "designer", text: result.reply, steps: result.steps },
        ]);
        if (mode === "code" && result.css) setPanel("css");
      }
    } catch (err) {
      setChat((current) => [
        ...current,
        {
          role: "designer",
          text: err instanceof Error ? err.message : "The designer could not answer.",
        },
      ]);
    } finally {
      setThinking(false);
      setPrompt("");
    }
  }

  async function runImageSearch(termOverride?: string) {
    setError(null);
    setImageResults(null);
    const term = (termOverride ?? imageTerm).trim();
    if (!term) return;
    try {
      const results =
        imageSource === "google"
          ? await searchGoogleImages({ term })
          : imageSource === "commons"
            ? await searchCommonsImages({ term })
            : await searchImages({ term });
      setImageResults(results as ImageResult[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image search failed.");
      setImageResults([]);
    }
  }

  /**
   * Builds a real theme from the written description and the pictures the
   * member picked, without calling the AI. This is the offline fallback, and
   * it uses those exact images.
   */
  function buildFromPicks() {
    const described = settingsFromDescription(
      prompt.trim() || themeName || "my profile",
      draft,
    ).settings;
    // a new set of colours must not throw away the sizes the member dragged:
    // the boxes keep their proportions, the new theme dresses them
    let next = normalizeSettings({
      ...described,
      layout: { ...described.layout, sizes: draft.layout.sizes },
    });
    const images = pickedImages;
    if (images[0]) {
      next = mergeSettings(next, {
        background: { imageUrl: images[0], repeat: "repeat", size: "auto" },
      });
    }
    if (images[1]) {
      next = mergeSettings(next, { banner: { imageUrl: images[1] } });
    }
    const extras = images.slice(2, 6).map((url, index): Decoration => ({
      id: `picked-${index}-${Date.now()}`,
      kind: "image",
      value: url,
      x: 78 - index * 8,
      y: 12 + index * 14,
      size: 64,
      rotate: 0,
      opacity: 0.95,
      animation: "float",
    }));
    if (extras.length) {
      next = mergeSettings(next, {
        decorations: [...next.decorations, ...extras].slice(0, 24),
      });
    }
    setHistory((current) => [...current.slice(-40), draft]);
    setFuture([]);
    setDraft(normalizeSettings(next));
    setOk(
      images.length
        ? "Built a layout from your description and the pictures you picked."
        : "Built a layout from your description. Pick pictures to add them.",
    );
  }

  /** Image URLs actually used by this layout, stored for credit. */
  function collectImageRefs(settings: ThemeSettings): string[] {
    const urls: string[] = [];
    const add = (value: string) => {
      if (value.startsWith("https://") && !urls.includes(value)) urls.push(value);
    };
    add(settings.background.imageUrl);
    add(settings.banner.imageUrl);
    for (const decoration of settings.decorations) {
      if (decoration.kind === "image") add(decoration.value);
    }
    for (const url of pickedImages) add(url);
    // a layout can hold up to 24 decorations, and every uploaded picture on it
    // should travel with the published theme
    return urls.slice(0, 24);
  }

  /** Saves a private draft. Never publishes without a second, explicit click. */
  function saveDraft() {
    const settings = settingsWithCode();
    void run(async () => {
      const imageRefs = collectImageRefs(settings);
      if (themeParam && themeDoc?.isOwner) {
        await updateTheme({
          themeId: themeParam as Id<"themes">,
          name: themeName,
          description: themeDescription,
          category: themeCategory,
          tags: themeTags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
            .slice(0, 6),
          settings,
          customCss: cssText,
          publish: false,
          note: "Saved as a draft",
          imageRefs,
          imageCredits: mediaCredits,
        });
        setOk("Draft saved privately. Publish it when you're happy with it.");
        return;
      }
      const id = await createTheme({
        name: themeName,
        description: themeDescription,
        category: themeCategory,
        tags: themeTags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
          .slice(0, 6),
        settings,
        customCss: cssText,
        publish: false,
        imageRefs,
        imageCredits: mediaCredits,
      });
      navigate(`/editor?theme=${id}`);
    }, "Draft saved privately. Publish it when you're happy with it.");
  }

  function rememberCredit(credit: {
    url: string;
    title: string;
    creator: string;
    license: string;
    licenseUrl: string;
    sourceUrl: string;
  }) {
    setMediaCredits((current) =>
      [credit, ...current.filter((row) => row.url !== credit.url)].slice(0, 12),
    );
  }

  function applyImage(
    url: string,
    target: PictureTarget = imageTarget,
    credit?: {
      url: string;
      title: string;
      creator: string;
      license: string;
      licenseUrl: string;
      sourceUrl: string;
    },
  ) {
    if (credit) rememberCredit(credit);
    if (target === "background") {
      apply((settings) => ({
        ...settings,
        background: { ...settings.background, imageUrl: url, repeat: "repeat", size: "auto" },
      }));
    } else if (target === "banner") {
      apply((settings) => ({ ...settings, banner: { ...settings.banner, imageUrl: url } }));
    } else if (replaceDecoId) {
      const id = replaceDecoId;
      setReplaceDecoId(null);
      apply((settings) => ({
        ...settings,
        decorations: settings.decorations.map((row) =>
          row.id === id ? { ...row, kind: "image" as const, value: url } : row,
        ),
      }));
      setOk("That decoration now uses your new picture.");
      return;
    } else {
      const decoration: Decoration = {
        id: `img-${Date.now()}`,
        kind: "image",
        value: url,
        x: 80,
        y: 10,
        size: 80,
        rotate: 0,
        opacity: 1,
        animation: "float",
      };
      apply((settings) => ({
        ...settings,
        decorations: [...settings.decorations, decoration].slice(0, 24),
      }));
    }
    setOk("Image added to your layout.");
  }

  /**
   * Uploads the chosen file to Convex storage and drops it straight into the
   * layout — background, banner, decoration or the profile picture itself.
   * The banner and background are written to the profile immediately: a
   * preview-only upload was the reason uploading one used to look like it did
   * nothing after a refresh.
   */
  async function uploadPicture(file: File, target: PictureTarget) {
    const problem = imageFileProblem(file);
    if (problem) {
      setError(problem);
      setOk(null);
      return;
    }
    setUploadBusy(true);
    setUploadPercent(0);
    setError(null);
    try {
      const uploadUrl = await generateUploadUrl({});
      const storageId = (await uploadToStorage(
        uploadUrl,
        file,
        setUploadPercent,
      )) as never;

      if (target === "avatar") {
        await setAvatarFromStorage({ storageId });
        setOk("New profile picture saved to your profile.");
        return;
      }
      if (target === "banner") {
        const saved = await setBannerFromStorage({ storageId });
        apply((settings) => ({
          ...settings,
          banner: { ...settings.banner, imageUrl: saved.url },
        }));
        setOk("Banner uploaded and saved — it is on your profile now.");
        return;
      }
      if (target === "background") {
        const saved = await setBackgroundFromStorage({ storageId });
        apply((settings) => ({
          ...settings,
          background: {
            ...settings.background,
            imageUrl: saved.url,
            size: "cover",
            repeat: "no-repeat",
          },
        }));
        setSavedAt(Date.now());
        setOk("Background picture uploaded and saved — it is on your profile now.");
        return;
      }
      const url = await uploadImage({ storageId });
      applyImage(url, target);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadBusy(false);
      setUploadPercent(null);
    }
  }

  /** Takes the uploaded background picture off the profile and the draft. */
  function removeBackgroundPicture() {
    void run(async () => {
      await clearBackground({});
      apply((settings) => ({
        ...settings,
        background: { ...settings.background, imageUrl: "" },
      }));
      setSavedAt(Date.now());
    }, "Background picture removed from your profile.");
  }

  /** Uploads an audio file into the existing library and plays it on the profile. */
  async function uploadSong(file: File) {
    const problem = audioFileProblem(file);
    if (problem) {
      setError(problem);
      setOk(null);
      return;
    }
    setSongBusy(true);
    setSongPercent(0);
    setError(null);
    try {
      const uploadUrl = await generateUploadUrl({});
      const storageId = (await uploadToStorage(
        uploadUrl,
        file,
        setSongPercent,
      )) as never;
      const added = await addPlaylistTrack({
        title: file.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 80) || "my song",
        artist: profile?.displayName ?? "myself",
        storageId,
      });
      // uploaded songs go straight on the profile, the MySpace way
      await setProfileSong({ trackId: added.id });
      setOk("Song uploaded and set as your profile music.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The song could not be uploaded.");
    } finally {
      setSongBusy(false);
      setSongPercent(null);
    }
  }

  function moveDecoration(index: number, delta: number) {
    apply((settings) => {
      const rows = [...settings.decorations];
      const to = index + delta;
      if (to < 0 || to >= rows.length) return settings;
      [rows[index], rows[to]] = [rows[to], rows[index]];
      return { ...settings, decorations: rows };
    });
  }

  async function validateAndUse() {
    setError(null);
    setOk(null);
    setImportBusy(true);
    try {
      const result = await resolveLink({ url: urlInput });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      applyImage(result.url, imageTarget, {
        url: result.url,
        title: result.title || "Imported picture",
        creator: result.via === "page" ? "see the linked page" : "unknown",
        license: result.via === "page" ? "check the linked page" : "check the source",
        licenseUrl: "",
        sourceUrl: result.sourceUrl,
      });
      setOk(result.message);
      setUrlInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That link did not work.");
    } finally {
      setImportBusy(false);
    }
  }

  /**
   * Uploads a picture, GIF or font for the code editor. The file is stored in
   * Convex storage, then registered on the member's asset shelf so the editor
   * can show it, insert its URL and delete it later.
   */
  async function uploadCodeAsset(file: File, kind: "image" | "font") {
    const problem = kind === "image" ? imageFileProblem(file) : fontFileProblem(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setCodeUpload({ kind, percent: 0 });
    try {
      const size = kind === "image" ? await measureImage(file) : {};
      const uploadUrl = await generateUploadUrl();
      const storageId = await uploadToStorage(uploadUrl, file, (percent) =>
        setCodeUpload({ kind, percent }),
      );
      const asset = await registerAsset({
        storageId: storageId as Id<"_storage">,
        name: file.name || (kind === "font" ? "font" : "picture"),
        kind,
        ...size,
      });
      setOk(`${asset.name} uploaded — insert it from your asset shelf.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That upload did not finish.");
    } finally {
      setCodeUpload(null);
    }
  }

  function deleteCodeAsset(asset: ProfileAssetRow) {
    void run(async () => {
      await removeAsset({ assetId: asset._id as Id<"profileAssets"> });
    }, `“${asset.name}” deleted from your asset shelf.`);
  }

  /** The saved layout plus the code currently in the three editors. */
  function settingsWithCode(settings: ThemeSettings = draft): ThemeSettings {
    return {
      ...settings,
      customHtml: htmlText,
      advancedCss: cssText,
      customJs: jsText,
    };
  }

  function saveProfile() {
    const settings = settingsWithCode();
    setProjectPreview(null);
    void run(async () => {
      await saveTheme({ settings, customCss: cssText });
      setDraft(normalizeSettings(settings));
      setSavedAt(Date.now());
    }, "Saved. Your profile is wearing it right now.");
  }

  /* ------------------------- imported project files ------------------------- */

  function restoreKey(): string {
    return `freeretrospace:profile-restore:${profile?.handle ?? "guest"}`;
  }

  /**
   * Keeps the design that was on the page before imported code replaced it.
   * The restoration lives on this device, which is where an accidental import
   * happens; the files themselves are saved on the profile.
   */
  function rememberBeforeImport() {
    try {
      window.localStorage.setItem(
        restoreKey(),
        JSON.stringify({
          html: htmlText,
          css: cssText,
          js: jsText,
          settings: draft,
          at: Date.now(),
        }),
      );
      setRestoreReady(true);
    } catch {
      // private mode: importing still works, there is just no local backup
    }
  }

  function applyImported(code: AppliedCode, mode: "apply" | "editor" | "preview") {
    if (mode === "preview") {
      setProjectPreview(code);
      setOk("Previewing the imported design. Nothing has been saved to your profile.");
      return;
    }
    rememberBeforeImport();
    setProjectPreview(null);
    const settings = normalizeSettings({
      ...draft,
      customHtml: code.html,
      advancedCss: code.css,
      customJs: code.js,
    });
    setHistory((current) => [...current.slice(-40), draft]);
    setFuture([]);
    setDraft(settings);
    setHtmlText(code.html);
    setCssText(code.css);
    setJsText(code.js);
    if (mode === "editor") {
      setPanel("html");
      setCodeTab("html");
      setOk("Imported files opened in the editor — press Save to put the design on your profile.");
      return;
    }
    void run(async () => {
      await saveTheme({ settings, customCss: code.css });
      setSavedAt(Date.now());
    }, "The imported design is now on your profile.");
  }

  /** Saves the imported design as a new personal theme, optionally published. */
  function saveImportedTheme(code: AppliedCode, publish: boolean) {
    rememberBeforeImport();
    const settings = normalizeSettings({
      ...draft,
      customHtml: code.html,
      advancedCss: code.css,
      customJs: code.js,
    });
    const tags = themeTags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 6);
    void run(async () => {
      const id = await createTheme({
        name: themeName || "My imported layout",
        description:
          themeDescription ||
          `Imported from ${code.entry || "my own files"} — HTML, CSS and JavaScript.`,
        category: themeCategory,
        tags,
        settings,
        customCss: code.css,
        publish,
        imageRefs: collectImageRefs(settings),
        imageCredits: mediaCredits,
      });
      setHtmlText(code.html);
      setCssText(code.css);
      setJsText(code.js);
      setDraft(settings);
      if (publish) navigate(`/themes/${id}`);
      else navigate(`/editor?theme=${id}`);
    }, publish
      ? "Published to the community gallery."
      : "Saved as a private theme you can switch back to.");
  }

  /**
   * Opens one saved project file in its own tab. Unlike applying an imported
   * project, this leaves the other two editors exactly as they were, so
   * inspecting a stylesheet can never blank the member's HTML.
   */
  function openProfileFile(file: ProfileAssetRow) {
    if (file.kind === "html") {
      setHtmlText(file.content ?? "");
      setPanel("html");
      setCodeTab("html");
    } else if (file.kind === "css") {
      setCssText(file.content ?? "");
      setPanel("css");
      setCodeTab("css");
    } else if (file.kind === "js") {
      setJsText(file.content ?? "");
      setPanel("html");
      setCodeTab("js");
    }
    setProjectPreview(null);
    setOk(
      `“${file.path ?? file.name}” opened in the editor — press Save to apply it.`,
    );
  }

  function restorePreviousVersion() {
    try {
      const raw = window.localStorage.getItem(restoreKey());
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        html?: unknown;
        css?: unknown;
        js?: unknown;
        settings?: unknown;
      };
      if (typeof parsed.html !== "string") return;
      setHtmlText(parsed.html);
      setCssText(typeof parsed.css === "string" ? parsed.css : "");
      setJsText(typeof parsed.js === "string" ? parsed.js : "");
      if (parsed.settings) setDraft(normalizeSettings(parsed.settings));
      setProjectPreview(null);
      setOk("The previous design is back in the editor — press Save to keep it.");
    } catch {
      setError("That backup could not be read in this browser.");
    }
  }

  function publishLayout() {
    const settings = settingsWithCode();
    void run(async () => {
      const imageRefs = collectImageRefs(settings);
      if (themeParam && themeDoc?.isOwner) {
        await updateTheme({
          themeId: themeParam as Id<"themes">,
          name: themeName,
          description: themeDescription,
          category: themeCategory,
          tags: themeTags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 6),
          settings,
          customCss: cssText,
          publish: true,
          note: "Saved and published from the editor",
          imageRefs,
          imageCredits: mediaCredits,
        });
        navigate(`/themes/${themeParam}`);
        return;
      }
      const id = await createTheme({
        name: themeName,
        description: themeDescription,
        category: themeCategory,
        tags: themeTags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 6),
        settings,
        customCss: cssText,
        publish: true,
        imageRefs,
        imageCredits: mediaCredits,
      });
      navigate(`/themes/${id}`);
    }, "Published to the community gallery.");
  }

  if (!session.profile) {
    return (
      <Box title="Edit profile">
        <p style={{ marginTop: 0 }}>
          <BtnLink to="/login?returnTo=/editor" small variant="primary">
            Log in
          </BtnLink>{" "}
          to design your profile. You can preview layouts in the{" "}
          <BtnLink to="/themes" small>
            gallery
          </BtnLink>{" "}
          without an account.
        </p>
      </Box>
    );
  }

  if (!ready) return <Loading what="your layout" />;

  const selectedInfo = selected ? PART_INFO[selected] : null;
  const selectedResizable =
    selected && isResizableBoxKey(selected) ? selected : null;
  const selectedSize = selectedResizable
    ? draft.layout.sizes[selectedResizable]
    : undefined;
  const selectedSection =
    selected && (SECTION_KEYS as readonly string[]).includes(selected)
      ? (selected as SectionKey)
      : null;

  // whatever is behind the boxes: a photo, a link or a preset's gradient
  const backgroundImage = draft.background.imageUrl.trim();

  const preview = (
    <div>
      <div className="editor-frame-bar">
        <span>
          <b>Live preview</b>{" "}
          <span className="retro-meta">click anything to edit it</span>
        </span>
        <span style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
          {(
            [
              ["desktop", "desktop"],
              ["tablet", "tablet"],
              ["mobile", "phone"],
            ] as const
          ).map(([id, label]) => (
            <Btn
              key={id}
              small
              className={device === id ? "is-active" : undefined}
              onClick={() => setDevice(id)}
              title={`Preview at ${label} width`}
            >
              {label}
            </Btn>
          ))}
          <Btn small onClick={undo} disabled={history.length === 0}>
            ↩ undo
          </Btn>
          <Btn small onClick={redo} disabled={future.length === 0}>
            ↪ redo
          </Btn>
          <Btn small onClick={saveProfile} disabled={busy}>
            {busy ? "saving…" : "save to profile"}
          </Btn>
        </span>
      </div>
      {projectPreview ? (
        <div className="editor-import-preview">
          <span>
            Previewing an imported design — your published profile has not
            changed.
          </span>
          <span style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            <Btn
              small
              variant="primary"
              disabled={busy}
              onClick={() => applyImported(projectPreview, "apply")}
            >
              use as my profile
            </Btn>
            <Btn small onClick={() => setProjectPreview(null)}>
              discard preview
            </Btn>
          </span>
        </div>
      ) : null}
      {textEdit ? (
        <TextEditBar
          draft={textEdit}
          onCancel={cancelTextEdit}
          onChange={changeText}
          onSave={() => void saveTextEdit()}
          actions={
            <button
              type="button"
              className="retro-linkish"
              onClick={() => setPanel(textPanel(textEdit.target))}
            >
              more text styling
            </button>
          }
        />
      ) : null}
      {selectedInfo || selectedSection || selectedResizable ? (
        <div className="editor-selected">
          {selectedInfo ? (
            <>
              <b>{selectedInfo.label}</b> — {selectedInfo.help}{" "}
              <Btn small onClick={() => setPanel(selectedInfo.panel)}>
                edit {selectedInfo.label.toLowerCase()}
              </Btn>
            </>
          ) : selectedSection ? (
            <>
              <b>{SECTION_LABELS[selectedSection]}</b> — move this box in the{" "}
              <button type="button" className="retro-linkish" onClick={() => setPanel("layout")}>
                layout panel
              </button>
              .
            </>
          ) : null}
          {selectedResizable ? (
            <span className="editor-selected-size">
              {selectedSize ? (
                <>
                  size {selectedSize.width ?? "auto"} ×{" "}
                  {selectedSize.height ?? "auto"}
                  {" · "}
                  <Btn small onClick={() => resetBoxSize(selectedResizable)}>
                    reset size
                  </Btn>
                </>
              ) : (
                "drag an edge or corner to resize"
              )}
            </span>
          ) : null}
          <Btn small onClick={() => setSelected(null)}>
            done
          </Btn>
        </div>
      ) : null}
      <div className="editor-preview" data-device={device}>
        <div
          className="editor-preview-page"
          style={{
            width:
              device === "desktop" ? "100%" : device === "tablet" ? 820 : 390,
            maxWidth: "100%",
            margin: "0 auto",
          }}
        >
          <ProfileBoard
            profile={sample}
            settings={previewSettings}
            css={css}
            tracks={songTracks}
            top8={top8}
            friendsCount={friends?.total ?? 0}
            hidePlayer={profile?.profileSongHidden}
            onSelectPart={selectPart}
            selectedPart={selected}
            onEditText={openTextEdit}
            editingText={textEdit?.target ?? null}
            onReorderSection={reorderSection}
            onResizeBox={resizeBox}
          />
        </div>
      </div>
      <div className="retro-meta" style={{ marginTop: 4 }}>
        CSS size: {css.length.toLocaleString()} characters ·{" "}
        {cssText.trim() ? "custom CSS attached" : "no custom CSS"}
        {savedAt ? ` · saved ${new Date(savedAt).toLocaleTimeString()}` : ""}
      </div>
    </div>
  );

  const editor = (
    <div>
      {/* three editing modes — all three edit the same theme */}
      <div className="editor-mode-nav">
        {MODES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={editMode === entry.id ? "active" : ""}
            onClick={() => setPanel(MODE_START[entry.id])}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div className="editor-mode-note">
        <b>{modeInfo.label.replace(/^\d+ · /, "")}:</b> {modeInfo.blurb}{" "}
        <span className="retro-meta">
          All three edit the same theme — switch between them any time, nothing
          you have done is lost, and the preview on the right always shows the
          current result.
        </span>
      </div>

      <div className="editor-panel-nav">
        {PANELS.filter((entry) => entry.mode === editMode).map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={panel === entry.id ? "active" : ""}
            onClick={() => {
              setPanel(entry.id);
              if (entry.id === "html") setCodeTab("html");
              if (entry.id === "css") setCodeTab("css");
            }}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="editor-panel">
        {panel === "start" ? (
          <>
            <p style={{ marginTop: 0 }}>
              <b>You don't need to know any code.</b> Pick a preset, then change
              colours, fonts and pictures with the buttons below. Everything
              previews on the right as you go.
            </p>
            <ol style={{ paddingLeft: 18, margin: "0 0 8px" }}>
              <li>Pick a starting look in <b>Presets</b>.</li>
              <li>Change the background, colours and fonts.</li>
              <li>
                Add a banner, decorations and a music player skin — or upload
                your own pictures straight from this device.
              </li>
              <li>Press <b>save to profile</b>, then <b>publish</b> if you want to share it.</li>
            </ol>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              <Btn small variant="primary" onClick={() => setPanel("presets")}>
                Show me presets
              </Btn>
              <Btn small onClick={() => setPanel("ai")}>
                Ask the AI designer
              </Btn>
              <Btn small onClick={() => setPanel("css")}>
                I know CSS, show me the code
              </Btn>
              <Btn small onClick={() => setPanel("html")}>
                I want to write my own HTML
              </Btn>
              <Btn
                small
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await resetTheme({});
                    setDraft(defaultSettings());
                    setCssText("");
                    setHtmlText("");
                    setJsText("");
                    setProjectPreview(null);
                    setHistory((current) => [...current, draft]);
                  }, "Back to the classic default.")
                }
              >
                Reset everything
              </Btn>
            </div>
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              Confused by a word? The <a href="/learn">learning centre</a>{" "}
              explains backgrounds, fonts, borders and CSS in plain English.
            </p>
          </>
        ) : null}

        {panel === "presets" ? (
          <>
            <p style={{ marginTop: 0 }} className="retro-meta">
              One click applies a whole look. Search or filter the catalogue,
              preview a theme, then apply it — undo puts it back.
            </p>
            <ThemeGallery
              activePresetId={draft.design.presetId}
              applyLabel="Use theme"
              showEditorLink={false}
              onApply={(preset) => {
                apply((settings) => applyPresetSettings(settings, preset));
                setThemeName(preset.name);
                setThemeDescription(preset.description);
                setThemeCategory(preset.category);
                setThemeTags(preset.tags.join(", "));
              }}
            />
          </>
        ) : null}

        {panel === "background" ? (
          <>
            <ColorRow
              label="Background colour"
              value={draft.background.color}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  background: { ...settings.background, color: value },
                }))
              }
            />
            <div className="retro-subbox" style={{ marginBottom: 6 }}>
              <b>Background picture</b>
              <div className="retro-meta" style={{ marginBottom: 4 }}>
                Upload a picture from this device. It is saved to your profile
                as soon as the upload finishes — no URL needed.
              </div>
              {backgroundImage ? (
                <div
                  style={{
                    display: "flex",
                    gap: 5,
                    alignItems: "center",
                    flexWrap: "wrap",
                    marginBottom: 4,
                  }}
                >
                  {backgroundIsPicture(backgroundImage) ? (
                    <img
                      className="editor-bg-thumb"
                      src={backgroundImage}
                      alt="Current background picture"
                    />
                  ) : (
                    // presets also store patterns and gradients here; show them
                    // as they look instead of a broken picture
                    <span
                      className="editor-bg-thumb editor-bg-thumb-pattern"
                      style={{ background: backgroundImage }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="retro-meta" style={{ flex: "1 1 110px" }}>
                    {backgroundIsPicture(backgroundImage)
                      ? "this picture is behind your boxes"
                      : "this pattern is behind your boxes"}
                  </span>
                  <Btn small disabled={busy} onClick={removeBackgroundPicture}>
                    Remove background picture
                  </Btn>
                </div>
              ) : (
                <div className="retro-meta" style={{ marginBottom: 4 }}>
                  No background picture right now — your background colour is
                  showing.
                </div>
              )}
              <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap" }}>
                <UploadButton
                  label="Upload background picture"
                  busy={uploadBusy}
                  onPick={(file) => void uploadPicture(file, "background")}
                />
                {uploadBusy && uploadPercent !== null ? (
                  <span className="retro-meta">uploading… {uploadPercent}%</span>
                ) : null}
              </div>
            </div>
            <Field label="Tile or picture URL" hint="https://… or a CSS gradient">
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                <TextInput
                  value={draft.background.imageUrl}
                  onChange={(event) =>
                    apply((settings) => ({
                      ...settings,
                      background: { ...settings.background, imageUrl: event.target.value },
                    }))
                  }
                  style={{ width: 230 }}
                  placeholder="https://…/glitter-tile.gif"
                />
                <Btn
                  small
                  onClick={() => {
                    setImageTarget("background");
                    setPanel("images");
                  }}
                >
                  find one
                </Btn>
              </div>
            </Field>
            <Field label="How it repeats">
              <Select
                value={draft.background.repeat}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    background: {
                      ...settings.background,
                      repeat: event.target.value as ThemeSettings["background"]["repeat"],
                    },
                  }))
                }
              >
                <option value="repeat">tile (repeat both ways)</option>
                <option value="repeat-x">repeat sideways</option>
                <option value="repeat-y">repeat up and down</option>
                <option value="no-repeat">no repeat</option>
              </Select>
            </Field>
            <div className="retro-subbox" style={{ marginBottom: 6 }}>
              <b>Background Image Size</b>
              {!draft.background.imageUrl ? (
                <div className="retro-meta">
                  Add a background picture above to see these controls at work.
                </div>
              ) : null}
              <div className="retro-meta" style={{ marginBottom: 4 }}>
                Cover fills the page and crops what spills over. Contain shows
                the whole picture. Custom uses the width and height you pick —
                a picture bigger than 100% spills past the page edges and is
                clipped there, behind your boxes, so nothing else moves.
              </div>
              <Field label="Display mode">
                <Select
                  value={draft.background.size}
                  aria-label="Background display mode"
                  onChange={(event) =>
                    apply((settings) => ({
                      ...settings,
                      background: {
                        ...settings.background,
                        size: event.target.value as ThemeSettings["background"]["size"],
                      },
                    }))
                  }
                >
                  <option value="cover">cover — fill the page, crop the edges</option>
                  <option value="contain">contain — show the whole picture</option>
                  <option value="custom">custom size — use the sliders</option>
                  <option value="auto">original size — no scaling</option>
                </Select>
              </Field>
              <Slider
                label="Width"
                value={draft.background.width}
                min={10}
                max={300}
                suffix="%"
                onChange={(value) => slideBackground({ width: value, size: "custom" })}
              />
              <Slider
                label="Height"
                value={draft.background.height}
                min={10}
                max={300}
                suffix="%"
                onChange={(value) => slideBackground({ height: value, size: "custom" })}
              />
              <div className="retro-meta" style={{ marginBottom: 4 }}>
                100% is one page wide and tall. Moving either slider switches the
                display mode to custom size. Cover and contain keep the
                picture's aspect ratio; custom stretches it to your numbers.
              </div>
              <Slider
                label="Horizontal position"
                value={draft.background.posX}
                min={0}
                max={100}
                suffix="%"
                onChange={(value) => slideBackground({ posX: value })}
              />
              <Slider
                label="Vertical position"
                value={draft.background.posY}
                min={0}
                max={100}
                suffix="%"
                onChange={(value) => slideBackground({ posY: value })}
              />
              <div
                style={{
                  display: "flex",
                  gap: 4,
                  flexWrap: "wrap",
                  alignItems: "center",
                  marginTop: 4,
                }}
              >
                <Btn small onClick={resetBackgroundSizing}>
                  Reset to Default
                </Btn>
                <span className="retro-meta">
                  puts the size and position back, keeps the picture
                </span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <label className="retro-label" style={{ margin: 0 }}>
                Scrolling
                <br />
                <Select
                  value={draft.background.attachment}
                  onChange={(event) =>
                    apply((settings) => ({
                      ...settings,
                      background: {
                        ...settings.background,
                        attachment: event.target.value as "scroll" | "fixed",
                      },
                    }))
                  }
                >
                  <option value="scroll">scrolls with page</option>
                  <option value="fixed">stays put</option>
                </Select>
              </label>
            </div>
            <Slider
              label="Darken the picture (overlay)"
              value={draft.background.overlay}
              min={0}
              max={90}
              suffix="%"
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  background: { ...settings.background, overlay: value },
                }))
              }
            />
          </>
        ) : null}

        {panel === "colors" ? (
          <>
            <div className="retro-meta" style={{ marginBottom: 4 }}>
              These colours apply to text, links and every box on your page.
            </div>
            <ColorRow
              label="Body text"
              value={draft.colors.text}
              onChange={(value) =>
                apply((settings) => ({ ...settings, colors: { ...settings.colors, text: value } }))
              }
            />
            <ColorRow
              label="Headings"
              value={draft.colors.heading}
              onChange={(value) =>
                apply((settings) => ({ ...settings, colors: { ...settings.colors, heading: value } }))
              }
            />
            <ColorRow
              label="Links"
              value={draft.colors.link}
              onChange={(value) =>
                apply((settings) => ({ ...settings, colors: { ...settings.colors, link: value } }))
              }
            />
            <ColorRow
              label="Links on hover"
              value={draft.colors.linkHover}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  colors: { ...settings.colors, linkHover: value },
                }))
              }
            />
            <ColorRow
              label="Faded text"
              value={draft.colors.muted}
              onChange={(value) =>
                apply((settings) => ({ ...settings, colors: { ...settings.colors, muted: value } }))
              }
            />
            <ColorRow
              label="Box background"
              value={draft.colors.boxBg}
              onChange={(value) =>
                apply((settings) => ({ ...settings, colors: { ...settings.colors, boxBg: value } }))
              }
            />
            <ColorRow
              label="Box border"
              value={draft.colors.boxBorder}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  colors: { ...settings.colors, boxBorder: value },
                }))
              }
            />
            <ColorRow
              label="Header text"
              value={draft.colors.headerText}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  colors: { ...settings.colors, headerText: value },
                }))
              }
            />
            <ColorRow
              label="Header bar top"
              value={draft.colors.headerFrom}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  colors: { ...settings.colors, headerFrom: value },
                }))
              }
            />
            <ColorRow
              label="Header bar bottom"
              value={draft.colors.headerTo}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  colors: { ...settings.colors, headerTo: value },
                }))
              }
            />
          </>
        ) : null}

        {panel === "text" ? (
          <>
            <Field label="Body font">
              <Select
                value={draft.fonts.body}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    fonts: { ...settings.fonts, body: event.target.value },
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
                value={draft.fonts.heading}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    fonts: { ...settings.fonts, heading: event.target.value },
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
            <Slider
              label="Text size"
              value={draft.fonts.size}
              min={9}
              max={18}
              onChange={(value) =>
                apply((settings) => ({ ...settings, fonts: { ...settings.fonts, size: value } }))
              }
            />
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              Classic MySpace was tiny on purpose — 10 or 11px. Bigger is easier
              to read, smaller is more 2006.
            </p>
          </>
        ) : null}

        {panel === "boxes" ? (
          <>
            <div className="retro-meta" style={{ marginBottom: 4 }}>
              Boxes are the bordered sections that hold your words.
            </div>
            <Slider
              label="Border thickness"
              value={draft.boxes.borderWidth}
              min={0}
              max={8}
              onChange={(value) =>
                apply((settings) => ({ ...settings, boxes: { ...settings.boxes, borderWidth: value } }))
              }
            />
            <Field label="Border style">
              <Select
                value={draft.boxes.borderStyle}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    boxes: {
                      ...settings.boxes,
                      borderStyle: event.target.value as ThemeSettings["boxes"]["borderStyle"],
                    },
                  }))
                }
              >
                <option value="solid">solid</option>
                <option value="dashed">dashed</option>
                <option value="dotted">dotted</option>
                <option value="double">double</option>
              </Select>
            </Field>
            <Slider
              label="Corner roundness"
              value={draft.boxes.radius}
              min={0}
              max={40}
              onChange={(value) =>
                apply((settings) => ({ ...settings, boxes: { ...settings.boxes, radius: value } }))
              }
            />
            <label style={{ display: "block", fontSize: 10, marginBottom: 4 }}>
              <input
                type="checkbox"
                checked={draft.boxes.shadow}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    boxes: { ...settings.boxes, shadow: event.target.checked },
                  }))
                }
              />{" "}
              drop shadow (very 2007)
            </label>
            <ColorRow
              label="Border colour"
              value={draft.colors.boxBorder}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  colors: { ...settings.colors, boxBorder: value },
                }))
              }
            />
          </>
        ) : null}

        {panel === "banner" ? (
          <>
            <Field label="Banner picture URL">
              <div style={{ display: "flex", gap: 3 }}>
                <TextInput
                  value={draft.banner.imageUrl}
                  onChange={(event) =>
                    apply((settings) => ({
                      ...settings,
                      banner: { ...settings.banner, imageUrl: event.target.value },
                    }))
                  }
                  style={{ width: 230 }}
                  placeholder="https://…"
                />
                <Btn
                  small
                  onClick={() => {
                    setImageTarget("banner");
                    setPanel("images");
                  }}
                >
                  find one
                </Btn>
              </div>
            </Field>
            <div className="retro-subbox" style={{ marginBottom: 6 }}>
              <b>Upload your own banner</b>
              <div className="retro-meta" style={{ marginBottom: 3 }}>
                A wide picture works best (PNG, JPG, WebP or GIF). It is saved to
                your profile the moment it finishes uploading.
              </div>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                <UploadButton
                  label="Upload a banner"
                  busy={uploadBusy}
                  onPick={(file) => void uploadPicture(file, "banner")}
                />
                {uploadBusy && uploadPercent !== null ? (
                  <span className="retro-meta">uploading… {uploadPercent}%</span>
                ) : null}
                {draft.banner.imageUrl ? (
                  <Btn
                    small
                    disabled={busy || uploadBusy}
                    onClick={() =>
                      void run(async () => {
                        await clearBanner({});
                        apply((settings) => ({
                          ...settings,
                          banner: { ...settings.banner, imageUrl: "" },
                        }));
                      }, "Banner removed from your profile.")
                    }
                  >
                    remove banner
                  </Btn>
                ) : null}
              </div>
              {draft.banner.imageUrl ? (
                <img
                  className="editor-banner-thumb"
                  src={draft.banner.imageUrl}
                  alt="Your banner"
                />
              ) : null}
            </div>
            <Field label="Words on the banner" hint="leave empty to show your name">
              <TextInput
                value={draft.banner.title}
                maxLength={80}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    banner: { ...settings.banner, title: event.target.value },
                  }))
                }
                style={{ width: "100%" }}
              />
            </Field>
            <ColorRow
              label="Banner text colour"
              value={draft.banner.titleColor}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  banner: { ...settings.banner, titleColor: value },
                }))
              }
            />
            <Field label="Banner font">
              <Select
                value={draft.banner.titleFont}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    banner: { ...settings.banner, titleFont: event.target.value },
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
            <Slider
              label="Banner height"
              value={draft.banner.height}
              min={40}
              max={400}
              onChange={(value) =>
                apply((settings) => ({ ...settings, banner: { ...settings.banner, height: value } }))
              }
            />
            <Field
              label="Banner crop focus"
              hint="which part of the picture stays in view"
            >
              <Select
                value={draft.banner.position ?? "center center"}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    banner: { ...settings.banner, position: event.target.value },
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
            <Slider
              label="Banner zoom"
              value={draft.banner.scale ?? 100}
              min={100}
              max={200}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  banner: { ...settings.banner, scale: value },
                }))
              }
            />
            <Field label="Banner text alignment">
              <Select
                value={draft.banner.align}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    banner: {
                      ...settings.banner,
                      align: event.target.value as ThemeSettings["banner"]["align"],
                    },
                  }))
                }
              >
                <option value="left">left</option>
                <option value="center">centre</option>
                <option value="right">right</option>
              </Select>
            </Field>
            <hr style={{ border: 0, borderTop: "1px solid #cccccc" }} />
            <Slider
              label="Profile picture size"
              value={draft.profilePic.size}
              min={80}
              max={320}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  profilePic: { ...settings.profilePic, size: value },
                }))
              }
            />
            <ColorRow
              label="Picture border"
              value={draft.profilePic.border}
              onChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  profilePic: { ...settings.profilePic, border: value },
                }))
              }
            />
            <label style={{ display: "block", fontSize: 10 }}>
              <input
                type="checkbox"
                checked={draft.profilePic.rounded}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    profilePic: { ...settings.profilePic, rounded: event.target.checked },
                  }))
                }
              />{" "}
              round picture
            </label>
            <div className="retro-subbox" style={{ marginBottom: 6 }}>
              <b>Upload a new profile picture</b>
              <div className="retro-meta" style={{ marginBottom: 3 }}>
                Straight from your device to your profile — no URL needed. It is
                saved as soon as the upload finishes.
              </div>
              <UploadButton
                label="Upload my picture"
                busy={uploadBusy}
                onPick={(file) => void uploadPicture(file, "avatar")}
              />
            </div>
            <BtnLink to="/settings" small>
              Change my actual picture
            </BtnLink>
          </>
        ) : null}

        {panel === "layout" ? (
          <>
            {selectedSection ? (
              <div className="retro-subbox" style={{ marginBottom: 6 }}>
                <b>{SECTION_LABELS[selectedSection]}</b> selected. Move it up or
                down to change where it appears.
                <div style={{ marginTop: 4, display: "flex", gap: 3 }}>
                  <Btn
                    small
                    onClick={() =>
                      apply((settings) => {
                        const order = [...settings.layout.order];
                        const index = order.indexOf(selectedSection);
                        if (index > 0) [order[index - 1], order[index]] = [order[index], order[index - 1]];
                        return { ...settings, layout: { ...settings.layout, order } };
                      })
                    }
                  >
                    ↑ move up
                  </Btn>
                  <Btn
                    small
                    onClick={() =>
                      apply((settings) => {
                        const order = [...settings.layout.order];
                        const index = order.indexOf(selectedSection);
                        if (index >= 0 && index < order.length - 1) {
                          [order[index + 1], order[index]] = [order[index], order[index + 1]];
                        }
                        return { ...settings, layout: { ...settings.layout, order } };
                      })
                    }
                  >
                    ↓ move down
                  </Btn>
                </div>
              </div>
            ) : null}
            <Field label="Columns">
              <Select
                value={String(draft.layout.columns)}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    layout: { ...settings.layout, columns: Number(event.target.value) === 1 ? 1 : 2 },
                  }))
                }
              >
                <option value="2">two columns (classic)</option>
                <option value="1">one column (easier on phones)</option>
              </Select>
            </Field>
            <label style={{ display: "block", fontSize: 10, marginBottom: 3 }}>
              <input
                type="checkbox"
                checked={draft.layout.showContactBox}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    layout: { ...settings.layout, showContactBox: event.target.checked },
                  }))
                }
              />{" "}
              show the contact box
            </label>
            <label style={{ display: "block", fontSize: 10, marginBottom: 6 }}>
              <input
                type="checkbox"
                checked={draft.layout.showMoodEmoticon}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    layout: { ...settings.layout, showMoodEmoticon: event.target.checked },
                  }))
                }
              />{" "}
              show my mood emoticon
            </label>
            <div className="retro-subbox" style={{ marginBottom: 6 }}>
              <b>Box sizes</b>
              <div className="retro-meta">
                Hover the edge or corner of any box in the preview until the
                resize cursor appears, then drag. A handle can also be focused
                and nudged with the arrow keys. Boxes never shrink past a
                usable minimum, and your sizes are saved with the rest of the
                layout.
              </div>
              {Object.keys(draft.layout.sizes).length ? (
                <Btn
                  small
                  onClick={() =>
                    apply((settings) => ({
                      ...settings,
                      layout: { ...settings.layout, sizes: {} },
                    }))
                  }
                >
                  reset every box size
                </Btn>
              ) : null}
            </div>
            <b style={{ fontSize: 10 }}>Section order</b>
            <p className="retro-meta" style={{ margin: "2px 0 4px" }}>
              Drag a box in the preview onto another box to move it there (drop
              on the top half to go above it, bottom half to go below). The
              arrows below do the same thing from the keyboard.
            </p>
            <ol className="editor-order">
              {draft.layout.order.map((key, index) => (
                <li key={key}>
                  <button
                    type="button"
                    className={selected === key ? "active" : ""}
                    onClick={() => setSelected(key)}
                  >
                    {SECTION_LABELS[key as SectionKey] ?? key}
                  </button>
                  <span>
                    <Btn
                      small
                      disabled={index === 0}
                      onClick={() =>
                        apply((settings) => {
                          const order = [...settings.layout.order];
                          [order[index - 1], order[index]] = [order[index], order[index - 1]];
                          return { ...settings, layout: { ...settings.layout, order } };
                        })
                      }
                    >
                      ↑
                    </Btn>{" "}
                    <Btn
                      small
                      disabled={index === draft.layout.order.length - 1}
                      onClick={() =>
                        apply((settings) => {
                          const order = [...settings.layout.order];
                          [order[index + 1], order[index]] = [order[index], order[index + 1]];
                          return { ...settings, layout: { ...settings.layout, order } };
                        })
                      }
                    >
                      ↓
                    </Btn>
                  </span>
                </li>
              ))}
            </ol>
          </>
        ) : null}

        {panel === "music" ? (
          <>
            <Field label="Player skin">
              <Select
                value={draft.musicPlayer.skin}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    musicPlayer: {
                      ...settings.musicPlayer,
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
            <Field label="Player position">
              <Select
                value={draft.musicPlayer.position}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    musicPlayer: {
                      ...settings.musicPlayer,
                      position: event.target.value as ThemeSettings["musicPlayer"]["position"],
                    },
                  }))
                }
              >
                <option value="top">under the banner</option>
                <option value="left">left column</option>
                <option value="right">right column</option>
              </Select>
            </Field>
            <Field label="Label above the player">
              <TextInput
                value={draft.musicPlayer.label}
                maxLength={40}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    musicPlayer: { ...settings.musicPlayer, label: event.target.value },
                  }))
                }
                style={{ width: "100%" }}
              />
            </Field>
            <Field label="Player controls">
              <label style={{ display: "flex", gap: 5, alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={draft.musicPlayer.controls}
                  onChange={(event) =>
                    apply((settings) => ({
                      ...settings,
                      musicPlayer: {
                        ...settings.musicPlayer,
                        controls: event.target.checked,
                      },
                    }))
                  }
                />
                Show play/pause, seek and volume
              </label>
            </Field>
            <p className="retro-meta" style={{ marginBottom: 4 }}>
              Choose “hidden” to keep your page silent. Untick the box above to
              keep the cover and song info but drop every button — pair it with
              “Start my song automatically” on the Music page. Visitors start
              playback themselves — browsers refuse to autoplay sound.
            </p>

            <div className="retro-subbox">
              <b>Your profile song</b>
              {(profile?.playlist?.length ?? 0) === 0 ? (
                <div className="retro-meta">
                  Nothing in your music library yet. Upload a song below and it
                  plays on your profile.
                </div>
              ) : (
                (profile?.playlist ?? []).map((track) => {
                  const playing =
                    Boolean(track.id) && profile?.profileSong?.trackId === track.id;
                  return (
                    <div
                      key={track.id ?? track.title}
                      style={{ display: "flex", gap: 4, alignItems: "center", padding: "2px 0" }}
                    >
                      <span style={{ flex: 1, fontSize: 10 }}>
                        {track.title} — {track.artist}
                      </span>
                      {playing ? (
                        <b style={{ fontSize: 10 }}>♥ playing</b>
                      ) : (
                        <Btn
                          small
                          variant="primary"
                          disabled={busy || !track.url}
                          onClick={() =>
                            void run(
                              () => setProfileSong({ trackId: track.id as string }),
                              `“${track.title}” is now your profile music.`,
                            )
                          }
                        >
                          play this
                        </Btn>
                      )}
                    </div>
                  );
                })
              )}

              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center", marginTop: 4 }}>
                <UploadButton
                  label="+ upload a song"
                  accept="audio/*"
                  busy={songBusy}
                  onPick={(file) => void uploadSong(file)}
                />
                {songBusy && songPercent !== null ? (
                  <span className="retro-meta">uploading… {songPercent}%</span>
                ) : null}
                {profile?.profileSong ? (
                  <Btn
                    small
                    disabled={busy || songBusy}
                    onClick={() =>
                      void run(
                        () => clearProfileSong({}),
                        "Profile music removed. The song stays in your library.",
                      )
                    }
                  >
                    remove profile music
                  </Btn>
                ) : null}
              </div>
              <div className="retro-meta" style={{ marginTop: 3 }}>
                Upload MP3, OGG, WAV, M4A or FLAC — the upload is added to your
                existing music library and set as your profile song.
              </div>
            </div>

            <BtnLink to="/music" small variant="primary">
              Manage my playlist
            </BtnLink>
          </>
        ) : null}

        {panel === "decor" ? (
          <>
            <div className="retro-meta" style={{ marginBottom: 4 }}>
              Decorations float above your page. Drag the sliders to position
              them. Click one in the preview to select it.
            </div>
            <div className="editor-deco-picks">
              {PIXEL_DECORATIONS.map((decor) => (
                <button
                  key={decor.id}
                  type="button"
                  className="editor-deco-pick"
                  title={`Add the ${decor.label}`}
                  aria-label={`Add the ${decor.label}`}
                  onClick={() => {
                    const decoration: Decoration = {
                      id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      kind: "emoji",
                      // the stored value is the sprite id itself (short enough
                      // for the server's cap on decoration values)
                      value: decor.id,
                      x: 82,
                      y: 12,
                      // 2x the 16px sprite, so it lands on whole pixels
                      size: 32,
                      rotate: 0,
                      opacity: 1,
                      animation: "float",
                    };
                    apply((settings) => ({
                      ...settings,
                      decorations: [...settings.decorations, decoration].slice(0, 24),
                    }));
                  }}
                >
                  <img src={decor.src} alt="" />
                </button>
              ))}
              <Btn
                small
                onClick={() => {
                  setImageTarget("deco");
                  setPanel("images");
                }}
              >
                + picture
              </Btn>
              <UploadButton
                label="+ upload a picture"
                busy={uploadBusy}
                onPick={(file) => void uploadPicture(file, "deco")}
              />
            </div>
            {uploadBusy && uploadPercent !== null ? (
              <div className="retro-meta">uploading… {uploadPercent}%</div>
            ) : null}

            {replaceDecoId ? (
              <div className="retro-subbox">
                Replacing a decoration: choose a picture below, search for one, or
                upload a new one.{" "}
                <Btn small onClick={() => setReplaceDecoId(null)}>
                  cancel
                </Btn>
              </div>
            ) : null}

            {myPictures.length > 0 ? (
              <div className="retro-subbox">
                <b>Your pictures</b>
                <div className="retro-meta" style={{ marginBottom: 3 }}>
                  Pictures you already uploaded or used on this site. Click one to
                  use it as a decoration.
                </div>
                <div className="editor-picture-grid">
                  {myPictures.map((url) => (
                    <button
                      key={url}
                      type="button"
                      className="editor-picture-chip"
                      title={url}
                      onClick={() => applyImage(url, "deco")}
                    >
                      <img src={url} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {draft.decorations.length === 0 ? (
              <Empty>No decorations yet. Add a pixel decoration or a picture.</Empty>
            ) : (
              draft.decorations.map((decoration, index) => {
                const art =
                  decoration.kind === "emoji" ? pixelDecorFor(decoration.value) : null;
                return (
                <div key={decoration.id} className="editor-deco">
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <b style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      {art ? (
                        <img className="editor-deco-pick is-inline" src={art.src} alt="" />
                      ) : null}
                      {art ? art.label : decoration.kind === "emoji" ? decoration.value : "image"}{" "}
                      <span className="retro-meta">#{index + 1}</span>
                    </b>
                    <span style={{ display: "flex", gap: 3, alignItems: "center" }}>
                      <Btn
                        small
                        disabled={index === 0}
                        title="move earlier"
                        onClick={() => moveDecoration(index, -1)}
                      >
                        ↑
                      </Btn>
                      <Btn
                        small
                        disabled={index === draft.decorations.length - 1}
                        title="move later"
                        onClick={() => moveDecoration(index, 1)}
                      >
                        ↓
                      </Btn>
                      {decoration.kind === "image" ? (
                        <Btn
                          small
                          onClick={() => {
                            setReplaceDecoId(decoration.id);
                            setImageTarget("deco");
                          }}
                        >
                          change picture
                        </Btn>
                      ) : null}
                      <Btn
                        small
                        onClick={() =>
                          apply((settings) => ({
                            ...settings,
                            decorations: settings.decorations.filter((row) => row.id !== decoration.id),
                          }))
                        }
                      >
                        remove
                      </Btn>
                    </span>
                  </div>
                  {decoration.kind === "image" ? (
                    <img
                      className="editor-deco-thumb"
                      src={decoration.value}
                      alt=""
                      loading="lazy"
                    />
                  ) : null}
                  <Slider
                    label="Across"
                    value={decoration.x}
                    min={0}
                    max={100}
                    suffix="%"
                    onChange={(value) =>
                      apply((settings) => ({
                        ...settings,
                        decorations: settings.decorations.map((row) =>
                          row.id === decoration.id ? { ...row, x: value } : row,
                        ),
                      }))
                    }
                  />
                  <Slider
                    label="Down"
                    value={decoration.y}
                    min={0}
                    max={100}
                    suffix="%"
                    onChange={(value) =>
                      apply((settings) => ({
                        ...settings,
                        decorations: settings.decorations.map((row) =>
                          row.id === decoration.id ? { ...row, y: value } : row,
                        ),
                      }))
                    }
                  />
                  <Slider
                    label="Size"
                    value={decoration.size}
                    min={8}
                    max={200}
                    onChange={(value) =>
                      apply((settings) => ({
                        ...settings,
                        decorations: settings.decorations.map((row) =>
                          row.id === decoration.id ? { ...row, size: value } : row,
                        ),
                      }))
                    }
                  />
                  <Slider
                    label="Tilt"
                    value={decoration.rotate}
                    min={-180}
                    max={180}
                    suffix="°"
                    onChange={(value) =>
                      apply((settings) => ({
                        ...settings,
                        decorations: settings.decorations.map((row) =>
                          row.id === decoration.id ? { ...row, rotate: value } : row,
                        ),
                      }))
                    }
                  />
                  <Slider
                    label="Opacity"
                    value={Math.round(decoration.opacity * 100)}
                    min={5}
                    max={100}
                    suffix="%"
                    onChange={(value) =>
                      apply((settings) => ({
                        ...settings,
                        decorations: settings.decorations.map((row) =>
                          row.id === decoration.id ? { ...row, opacity: value / 100 } : row,
                        ),
                      }))
                    }
                  />
                  <Field label="Motion">
                    <Select
                      value={decoration.animation}
                      onChange={(event) =>
                        apply((settings) => ({
                          ...settings,
                          decorations: settings.decorations.map((row) =>
                            row.id === decoration.id
                              ? {
                                  ...row,
                                  animation: event.target
                                    .value as Decoration["animation"],
                                }
                              : row,
                          ),
                        }))
                      }
                    >
                      <option value="none">still</option>
                      <option value="float">float</option>
                      <option value="spin">spin</option>
                      <option value="sparkle">sparkle</option>
                    </Select>
                  </Field>
                </div>
                );
              })
            )}
          </>
        ) : null}

        {panel === "effects" ? (
          <>
            <div className="retro-meta" style={{ marginBottom: 4 }}>
              Maximum 2007 energy. All optional.
            </div>
            {(
              [
                ["glitterText", "glittery text shadow"],
                ["sparkleTrail", "sparkle trail on the cursor"],
                ["fallingHearts", "falling hearts"],
                ["glowBorders", "glowing box borders"],
                ["marqueeMood", "scrolling mood text"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} style={{ display: "block", fontSize: 10, marginBottom: 3 }}>
                <input
                  type="checkbox"
                  checked={draft.effects[key]}
                  onChange={(event) =>
                    apply((settings) => ({
                      ...settings,
                      effects: { ...settings.effects, [key]: event.target.checked },
                    }))
                  }
                />{" "}
                {label}
              </label>
            ))}
            <label style={{ display: "block", fontSize: 10 }}>
              <input
                type="checkbox"
                checked={draft.layout.showMoodEmoticon}
                onChange={(event) =>
                  apply((settings) => ({
                    ...settings,
                    layout: { ...settings.layout, showMoodEmoticon: event.target.checked },
                  }))
                }
              />{" "}
              show my mood face
            </label>
          </>
        ) : null}

        {panel === "images" ? (
          <>
            <div className="retro-meta" style={{ marginBottom: 4 }}>
              Real image search with no key needed: Openverse and Wikimedia
              Commons both return openly licensed pictures with the creator and
              licence attached. Google Images works when this deployment has API
              keys; Google and Pinterest can always be searched by link and
              imported by URL or upload.
            </div>
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap", marginBottom: 5 }}>
              <Btn
                small
                variant={imageSource === "openverse" ? "primary" : "default"}
                onClick={() => setImageSource("openverse")}
              >
                Openverse (licensed)
              </Btn>
              <Btn
                small
                variant={imageSource === "commons" ? "primary" : "default"}
                onClick={() => setImageSource("commons")}
              >
                Wikimedia Commons (no key)
              </Btn>
              <Btn
                small
                variant={imageSource === "google" ? "primary" : "default"}
                onClick={() => setImageSource("google")}
              >
                Google Images
              </Btn>
              <Btn
                small
                variant={imageSource === "links" ? "primary" : "default"}
                onClick={() => setImageSource("links")}
              >
                Pinterest / import
              </Btn>
            </div>
            {imageSource === "google" && providerInfo && !providerInfo.google ? (
              <Notice>
                Google image search is not connected. Add{" "}
                <b>GOOGLE_CSE_API_KEY</b> and <b>GOOGLE_CSE_ID</b> to the Convex
                environment (Programmable Search Engine with image search on),
                then reload. Meanwhile use the Google Images link below and paste
                a picture URL.
              </Notice>
            ) : null}
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap", marginBottom: 5 }}>
              {[
                "emo",
                "pink glitter",
                "gothic",
                "black lace",
                "butterflies",
                "skulls",
                "Y2K",
                "scene kid",
                "vintage anime",
                "stars",
                "hearts",
                "graffiti",
              ].map((term) => (
                <Btn
                  key={term}
                  small
                  onClick={() => {
                    setImageTerm(term);
                    void runImageSearch(term);
                  }}
                >
                  {term}
                </Btn>
              ))}
            </div>
            <Field label="What are you looking for?">
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                <TextInput
                  value={imageTerm}
                  onChange={(event) => setImageTerm(event.target.value)}
                  placeholder="2000s glitter background"
                  style={{ width: 220 }}
                />
                {imageSource !== "links" ? (
                  <Btn small variant="primary" onClick={() => void runImageSearch()}>
                    Search
                  </Btn>
                ) : (
                  <span className="retro-meta" style={{ alignSelf: "center" }}>
                    use the search links below
                  </span>
                )}
              </div>
            </Field>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
              {(
                [
                  ["background", "use as background"],
                  ["banner", "use as banner"],
                  ["deco", "add as decoration"],
                ] as const
              ).map(([value, label]) => (
                <label key={value} style={{ fontSize: 10 }}>
                  <input
                    type="radio"
                    checked={imageTarget === value}
                    onChange={() => setImageTarget(value)}
                  />{" "}
                  {label}
                </label>
              ))}
            </div>
            <Field
              label="Or paste a picture link"
              hint="a direct .gif/.png/.jpg link, or the page that shows it"
            >
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                <TextInput
                  value={urlInput}
                  onChange={(event) => setUrlInput(event.target.value)}
                  placeholder="https://i.pinimg.com/736x/… .jpg"
                  style={{ width: 220 }}
                />
                <Btn small disabled={importBusy} onClick={() => void validateAndUse()}>
                  {importBusy ? "checking…" : "check & use"}
                </Btn>
              </div>
            </Field>
            <div className="retro-subbox">
              <b>Search Google Images and Pinterest</b>
              <div className="retro-meta" style={{ marginBottom: 4 }}>
                These open a normal image search in a new tab. Either copy the
                picture's own address, or just copy the page link — a Pinterest
                pin link works, the picture inside the page is found for you and
                the page is saved with your layout for credit. (Pinterest's own
                search API still needs approved app access, so searching happens
                in their tab rather than through a private endpoint.)
              </div>
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                <a
                  className="retro-btn retro-btn-small"
                  href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(imageTerm)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Google Images
                </a>
                <a
                  className="retro-btn retro-btn-small"
                  href={`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(imageTerm)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Pinterest
                </a>
                <a
                  className="retro-btn retro-btn-small"
                  href={`https://www.tumblr.com/search/${encodeURIComponent(imageTerm)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Tumblr
                </a>
              </div>
              <div className="retro-meta" style={{ marginTop: 4 }}>
                Only use pictures you have the right to use, and credit the
                creator on your page. Search results are not automatically
                licensed for reuse.
              </div>
            </div>
            <div className="retro-subbox">
              <b>Upload a picture</b>
              <div className="retro-meta" style={{ marginBottom: 3 }}>
                Pick a file from your device — no URL, CSS or HTML. It will be
                used as the {imageTarget === "deco" ? "decoration" : imageTarget}.
              </div>
              <UploadButton
                label="Choose a file"
                busy={uploadBusy}
                onPick={(file) => void uploadPicture(file, imageTarget)}
              />
            </div>
            {pickedImages.length > 0 ? (
              <div className="retro-subbox" style={{ marginBottom: 6 }}>
                <b>Picked pictures ({pickedImages.length})</b>
                <div className="retro-meta" style={{ marginBottom: 3 }}>
                  First becomes the background, second the banner, the rest
                  become decorations. The AI uses these exact images.{" "}
                  <button
                    type="button"
                    className="retro-linkish"
                    onClick={() => setPickedImages([])}
                  >
                    clear
                  </button>
                </div>
                <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                  {pickedImages.map((url) => (
                    <img
                      key={url}
                      src={url}
                      alt=""
                      style={{ width: 52, height: 52, objectFit: "cover", border: "1px solid #666" }}
                    />
                  ))}
                </div>
                <div style={{ marginTop: 4 }}>
                  <Btn small onClick={buildFromPicks}>
                    Build this layout from my picks (no AI)
                  </Btn>
                </div>
              </div>
            ) : null}
            {imageResults === null ? (
              <div className="retro-meta">Search results appear here.</div>
            ) : imageResults.length === 0 ? (
              <Empty>Nothing found. Try a simpler phrase.</Empty>
            ) : (
              <div className="editor-image-grid">
                {imageResults.map((result) => (
                  <figure key={result.id}>
                    <img src={result.thumbnail} alt={result.title} loading="lazy" />
                    <figcaption>
                      <b>{result.title}</b>
                      <span className="retro-meta">
                        {result.creator} · {result.license}
                      </span>
                      <span style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                        <Btn
                          small
                          onClick={() =>
                            applyImage(result.url, imageTarget, {
                              url: result.url,
                              title: result.title,
                              creator: result.creator,
                              license: result.license,
                              licenseUrl: result.licenseUrl,
                              sourceUrl: result.sourceUrl,
                            })
                          }
                        >
                          use
                        </Btn>
                        <Btn
                          small
                          onClick={() =>
                            setPickedImages((current) =>
                              current.includes(result.url)
                                ? current.filter((url) => url !== result.url)
                                : [...current, result.url].slice(0, 6),
                            )
                          }
                        >
                          {pickedImages.includes(result.url) ? "unpick" : "+ ai"}
                        </Btn>
                        {result.sourceUrl ? (
                          <a
                            href={result.sourceUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="retro-meta"
                          >
                            source
                          </a>
                        ) : null}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </>
        ) : null}

        {panel === "ai" ? (
          <>
            <div className="editor-crosslink">
              <b>The AI writes into the same theme.</b> Anything it changes you
              can then fine-tune in the simple editor, or read as CSS in the
              code editor.{" "}
              <button type="button" className="retro-linkish" onClick={() => setPanel("presets")}>
                simple controls
              </button>
              {" · "}
              <button type="button" className="retro-linkish" onClick={() => setPanel("css")}>
                generated CSS
              </button>
            </div>
            {aiOn === false ? (
              <Notice>
                The AI designer is not configured on this deployment. Presets,
                image search and the visual editor all work without it.
              </Notice>
            ) : null}
            <div className="retro-subbox" style={{ marginBottom: 6 }}>
              <b>Describe it, and it happens.</b>
              <div className="retro-meta">
                “make my profile look like a 2006 emo page”, “pink glitter with
                butterflies”, “darker but keep the pink glitter”.
              </div>
            </div>
            <Field label="What should I do?">
              <div style={{ display: "flex", gap: 3 }}>
                {(
                  [
                    ["do", "Do it for me"],
                    ["teach", "Teach me"],
                    ["show", "Show me"],
                    ["code", "Edit the code"],
                  ] as const
                ).map(([value, label]) => (
                  <label key={value} style={{ fontSize: 10 }}>
                    <input
                      type="radio"
                      checked={mode === value}
                      onChange={() => setMode(value)}
                    />{" "}
                    {label}
                  </label>
                ))}
              </div>
            </Field>
            <div className="editor-chat">
              {chat.length === 0 ? (
                <div className="retro-meta">
                  Ask for anything. Follow-ups work — “make it darker”, “move the
                  player left”, “explain what you changed”.
                </div>
              ) : (
                chat.map((entry, index) => (
                  <div key={index} className={`editor-chat-row ${entry.role}`}>
                    <b>{entry.role === "you" ? "you" : "designer"}:</b>{" "}
                    <span style={{ whiteSpace: "pre-wrap" }}>{entry.text}</span>
                    {entry.steps && entry.steps.length > 0 ? (
                      <ol style={{ margin: "3px 0 0", paddingLeft: 16 }}>
                        {entry.steps.map((step, stepIndex) => (
                          <li key={stepIndex}>{step}</li>
                        ))}
                      </ol>
                    ) : null}
                  </div>
                ))
              )}
              {thinking ? (
                <div className="editor-chat-row designer">
                  <b>designer:</b> <i>thinking about your layout…</i>
                </div>
              ) : null}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void askAi(prompt);
              }}
              style={{ marginTop: 6 }}
            >
              <TextArea
                rows={3}
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="make it look like a 2006 emo profile with a tiled black background"
              />
              <div
                style={{ display: "flex", gap: 3, flexWrap: "wrap", marginTop: 3 }}
              >
                <Btn type="submit" small variant="primary" disabled={thinking}>
                  {thinking ? "working…" : "Send to designer"}
                </Btn>
                <Btn small onClick={buildFromPicks} title="Works without the AI">
                  Build from my picks
                </Btn>
                <Btn
                  small
                  disabled={history.length === 0}
                  onClick={undo}
                  title="Undo the last change, including AI changes"
                >
                  undo last change
                </Btn>
                <Btn
                  small
                  onClick={() => {
                    setChat([]);
                  }}
                >
                  clear chat
                </Btn>
              </div>
            </form>
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              Your chat is saved so the designer remembers what you asked for.
              Nothing is sent anywhere except the AI provider this site uses.
            </p>
          </>
        ) : null}

        {panel === "html" || panel === "css" ? (
          <>
            <div className="editor-crosslink">
              Your code is compiled into the same profile the simple controls
              edit — both live on the same page, and the preview on the right
              follows every keystroke.{" "}
              <button type="button" className="retro-linkish" onClick={() => setPanel("start")}>
                back to the simple controls
              </button>
              {" · "}
              <BtnLink to="/learn" small>
                learning centre
              </BtnLink>
            </div>
            <ProfileCodeStudio
              html={htmlText}
              css={cssText}
              js={jsText}
              onHtmlChange={setHtmlText}
              onCssChange={setCssText}
              onJsChange={setJsText}
              onOpenImporter={() => setImporterOpen(true)}
              tab={codeTab}
              onTabChange={(next) => {
                setCodeTab(next);
                if (next === "html") setPanel("html");
                else if (next === "css") setPanel("css");
              }}
              assets={profileAssets as ProfileAssetRow[] | undefined}
              uploading={codeUpload}
              onUpload={uploadCodeAsset}
              onDeleteAsset={deleteCodeAsset}
              onNotice={(message) => {
                setError(null);
                setOk(message);
              }}
              onSave={saveProfile}
              onResetCode={() => {
                setHtmlText("");
                setCssText("");
                setJsText("");
                setDraft((current) =>
                  normalizeSettings({
                    ...current,
                    customHtml: "",
                    advancedCss: "",
                    customJs: "",
                  }),
                );
                setOk("Custom code removed from the editor — press Save to apply it.");
              }}
              placement={draft.layout.customHtmlPosition}
              onPlacementChange={(value) =>
                apply((settings) => ({
                  ...settings,
                  layout: { ...settings.layout, customHtmlPosition: value },
                }))
              }
              backupKey={`freeretrospace:profile-code-backup:${profile?.handle ?? "guest"}`}
            />
          </>
        ) : null}
      </div>

      <div className="editor-publish">
        <b>Save & share</b>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 4 }}>
          <Btn variant="primary" disabled={busy} onClick={saveProfile}>
            {busy ? "saving…" : "Save to my profile"}
          </Btn>
          <Btn
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await navigator.clipboard.writeText(window.location.href);
              }, "Editor link copied.")
            }
          >
            Copy editor link
          </Btn>
          <Btn
            disabled={busy}
            onClick={() => {
              if (window.confirm("Reset your profile to the classic default?")) {
                void run(async () => {
                  await resetTheme({});
                  setDraft(defaultSettings());
                  setCssText("");
                  setHtmlText("");
                  setJsText("");
                  setProjectPreview(null);
                }, "Reset to the classic default.");
              }
            }}
          >
            Reset everything
          </Btn>
        </div>
        <div style={{ marginTop: 8, display: "flex", gap: 4, flexWrap: "wrap" }}>
          <TextInput
            value={themeName}
            onChange={(event) => setThemeName(event.target.value)}
            placeholder="layout name"
            style={{ width: 170 }}
          />
          <Select
            value={themeCategory}
            onChange={(event) => setThemeCategory(event.target.value)}
          >
            {THEME_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
          <TextInput
            value={themeTags}
            onChange={(event) => setThemeTags(event.target.value)}
            placeholder="tags: glitter, pink, emo"
            style={{ width: 190 }}
          />
        </div>
        <div style={{ marginTop: 4 }}>
          <TextInput
            value={themeDescription}
            onChange={(event) => setThemeDescription(event.target.value)}
            placeholder="one line about this layout"
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ marginTop: 4, display: "flex", gap: 3, flexWrap: "wrap" }}>
          <Btn small disabled={busy} onClick={saveDraft}>
            Save as private draft
          </Btn>
          <Btn small disabled={busy} onClick={publishLayout}>
            {themeParam && profile?.themeId === themeParam
              ? "Save & publish update"
              : "Publish to the gallery"}
          </Btn>
          <BtnLink to="/themes" small>
            See the gallery
          </BtnLink>
          <BtnLink to={`/profile/${session.profile.handle}`} small>
            View my profile
          </BtnLink>
        </div>
        <p className="retro-meta" style={{ margin: "4px 0 0" }}>
          Publishing creates a gallery entry. Your profile keeps its own copy, so
          editing it later never changes what other people installed.
        </p>
        <p className="retro-meta" style={{ margin: "2px 0 0" }}>
          Your profile picture and songs are published with the layout too, so
          whoever installs it gets the whole look, not just the colours.
        </p>
      </div>

      {error ? <Notice>{error}</Notice> : null}
      {ok ? <Notice kind="ok">{ok}</Notice> : null}
    </div>
  );

  return (
    <div>
      <div className="retro-page-head">
        <div>
          <h1>Edit profile</h1>
          <p className="retro-meta" style={{ margin: 0 }}>
            No HTML needed. Click anything in the preview to change it, or use the
            panels. Everything saves to your real profile.
          </p>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          <Btn small variant="primary" onClick={() => setImporterOpen(true)}>
            Import code files
          </Btn>
          <BtnLink to="/learn" small>
            Learning centre
          </BtnLink>
          <BtnLink to="/themes" small>
            Layout gallery
          </BtnLink>
        </div>
      </div>

      <div className="editor-layout" ref={layoutRef}>
        <div
          className="editor-panel-column"
          style={{
            flex: `0 1 ${panelWidth}px`,
            minWidth: 300,
            maxWidth: 760,
            width: `min(${panelWidth}px, 100%)`,
          }}
        >
          {editor}
        </div>
        <div
          className="editor-split"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize the editor and preview"
          aria-valuenow={panelWidth}
          aria-valuemin={300}
          aria-valuemax={760}
          tabIndex={0}
          onPointerDown={(event) => {
            draggingPanel.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            document.body.style.cursor = "col-resize";
            document.body.style.userSelect = "none";
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              setPanelWidth((width) => Math.max(300, width - 24));
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              setPanelWidth((width) => Math.min(760, width + 24));
            }
          }}
          title="Drag to resize the editor"
        >
          <span aria-hidden="true">⋮⋮</span>
        </div>
        <div style={{ flex: "1 1 560px", minWidth: 0 }}>{preview}</div>
      </div>

      <ProfileImporter
        open={importerOpen}
        onClose={() => setImporterOpen(false)}
        onApply={(code) => applyImported(code, "apply")}
        onOpenInEditor={(code) => applyImported(code, "editor")}
        onOpenFile={openProfileFile}
        onPreview={(code) => applyImported(code, "preview")}
        onSaveTheme={(code) => saveImportedTheme(code, false)}
        onPublishTheme={(code) => saveImportedTheme(code, true)}
        onRestore={restorePreviousVersion}
        hasBackup={restoreReady}
        handle={profile?.handle}
        onNotice={(message) => {
          setError(null);
          setOk(message);
        }}
      />

      <Box title="Stuck?">
        <p style={{ marginTop: 0 }}>
          Ask the <button type="button" className="retro-linkish" onClick={() => setPanel("ai")}>
            AI designer
          </button>{" "}
          in plain language, or read the{" "}
          <a href="/learn">beginner tutorials</a>. Nothing you do here can break
          your account, and every change can be undone.
        </p>
        <p className="retro-meta" style={{ marginBottom: 0 }}>
          Saved layouts are validated on the server: colours are checked,
          pictures must be https, HTML is scrubbed of scripts and frames, and
          custom CSS is compiled and scoped to your own profile. Line-numbered
          warnings appear under the code editor whenever something is removed.
        </p>
      </Box>
    </div>
  );
}
