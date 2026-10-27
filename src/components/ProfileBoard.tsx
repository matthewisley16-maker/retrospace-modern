import {
  SECTION_KEYS,
  isResizableBoxKey,
  sanitizeCustomHtml,
  type BoxSize,
  type ResizableBoxKey,
  type SectionKey,
  type ThemeSettings,
} from "@/convex/lib/themeCore";
import { boxSizeStyle } from "@/lib/boxResize";
import { ProfileSandbox } from "@/components/ProfileSandbox";
import { sanitizeProfileJs } from "@/convex/lib/profileCode";
import { ResizeHandles } from "@/components/ResizeHandles";
import { initialsOf, sceneLabel, timeAgo } from "@/lib/format";
import { pixelDecorFor } from "@/lib/pixelDecor";
import {
  sameTextTarget,
  textLabel,
  type TextTarget,
} from "@/lib/editableText";
import { MusicPlayer, type Track } from "@/components/MusicPlayer";
import { RichText } from "@/components/RichText";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";

export type BoardProfile = {
  displayName: string;
  handle: string;
  moodEmoticon?: string;
  headline: string;
  location?: string;
  age?: number | null;
  gender?: string;
  avatarUrl?: string;
  bio: string;
  whoIdLikeToMeet?: string;
  interests?: string;
  favoriteMusic?: string;
  favoriteMovies?: string;
  favoriteTv?: string;
  favoriteBooks?: string;
  heroes?: string;
  songTitle: string;
  songArtist: string;
  profileViews: number;
  createdAt: number;
  lastActiveAt: number;
  scene: string;
  showOnlineStatus?: boolean;
};

export type BoardFriend = {
  name: string;
  handle: string;
  avatarUrl?: string;
};

const SECTION_TITLES: Record<SectionKey, string> = {
  aboutMe: "About me",
  whoIdLikeToMeet: "Who I'd like to meet",
  details: "Details",
  interests: "General interests",
  music: "Music",
  movies: "Movies",
  tv: "Television",
  books: "Books",
  heroes: "Heroes",
  top8: "Top 8 friends",
  friends: "Friends",
  comments: "Comments",
  testimonials: "Testimonials",
  blog: "Blog",
};

/**
 * The member's own picture, with the initials fallback only when there is no
 * picture or the file genuinely cannot be loaded. Keyed by URL at the call
 * site, so a new upload never keeps a previous failure.
 */
function ProfilePicture({ url, name }: { url?: string; name: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const broken = Boolean(url) && failedUrl === url;
  if (!url || broken) {
    return (
      <div
        className="ms-pic-fallback"
        style={{ width: "100%", aspectRatio: "1 / 1", fontSize: 46 }}
      >
        {initialsOf(name)}
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={name}
      loading="lazy"
      decoding="async"
      onError={() => setFailedUrl(url)}
    />
  );
}

export function ProfileBoard({
  profile,
  settings,
  css,
  tracks,
  top8,
  friendsCount,
  hidePlayer,
  autoPlayMusic,
  slots,
  onSelectPart,
  selectedPart,
  onEditText,
  editingText,
  onReorderSection,
  onResizeBox,
}: {
  profile: BoardProfile;
  settings: ThemeSettings;
  css: string;
  tracks: Track[];
  top8: BoardFriend[];
  friendsCount: number;
  /** the member hid their player without clearing the selected song */
  hidePlayer?: boolean;
  /** the member chose to start their song as soon as the page opens */
  autoPlayMusic?: boolean;
  slots?: Partial<Record<SectionKey | "contactBox", ReactNode>>;
  onSelectPart?: (part: string) => void;
  selectedPart?: string | null;
  /** editor only: clicking a piece of text edits it in place */
  onEditText?: (target: TextTarget) => void;
  editingText?: TextTarget | null;
  /** editor only: drag one section box onto another to reorder the layout */
  onReorderSection?: (from: SectionKey, to: SectionKey, place: "before" | "after") => void;
  /**
   * editor only: drag a box's edge or corner to resize it. Without this the
   * board draws no handles at all, so a published profile can never be resized
   * by a visitor.
   */
  onResizeBox?: (
    key: ResizableBoxKey,
    size: BoxSize,
    phase: "start" | "move" | "end" | "cancel",
  ) => void;
}) {
  const [dragging, setDragging] = useState<{
    from: SectionKey;
    over: SectionKey | null;
    place: "before" | "after";
  } | null>(null);
  // the themed in-page tab strip: every theme restyles it, and choosing a tab
  // scrolls to that section without navigating away from the profile
  const [activeTab, setActiveTab] = useState<SectionKey>("aboutMe");
  // which box is mid-resize: the others must not start an HTML5 drag, and the
  // one being resized wears an outline so it is obvious what is moving
  const [resizingKey, setResizingKey] = useState<string | null>(null);
  const selectable = Boolean(onSelectPart);

  function jumpTo(key: SectionKey) {
    setActiveTab(key);
    // the Music tab goes to the player when there is one, otherwise to the
    // member's favourite-music section
    const node =
      (key === "music" ? document.getElementById("ms-player-area") : null) ??
      document.getElementById(`ms-${key}`);
    if (!node) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  /**
   * Click-to-edit text. Renders a plain span for visitors (no handler, no
   * outline, no cursor) and a labelled, focusable one inside the editor.
   */
  function textSpan(
    target: TextTarget,
    children: React.ReactNode,
    className?: string,
    as: "span" | "div" = "span",
  ) {
    if (!onEditText) {
      const Tag = as;
      return <Tag className={className}>{children}</Tag>;
    }
    const active = sameTextTarget(editingText, target);
    const Tag = as;
    return (
      <Tag
        className={`ms-editable ${className ?? ""}${active ? " ms-editing" : ""}`.trim()}
        data-ms-edit={textLabel(target)}
        title={`Click to edit ${textLabel(target).toLowerCase()}`}
        role="button"
        tabIndex={0}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onEditText(target);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            onEditText(target);
          }
        }}
      >
        {children}
      </Tag>
    );
  }

  /**
   * A field the member has not filled in yet. On a live profile it reads as
   * ordinary muted text; in a preview it stays clickable, so an empty field can
   * be filled in from the page itself.
   */
  function placeholder(target: TextTarget, fallback: string) {
    const muted = <span className="ms-muted">{fallback}</span>;
    return onEditText ? textSpan(target, muted) : muted;
  }

  const part = (name: string) => ({
    "data-ms-part": name,
    onClick: selectable
      ? (event: React.MouseEvent) => {
          event.stopPropagation();
          onSelectPart?.(name);
        }
      : undefined,
  });

  const cls = (name: string) =>
    `${selectable ? "ms-selectable" : ""} ${
      selectedPart === name ? "ms-selected" : ""
    }`.trim() || undefined;

  const order: SectionKey[] = (
    settings.layout.order.length ? settings.layout.order : [...SECTION_KEYS]
  ).filter((key): key is SectionKey =>
    (SECTION_KEYS as readonly string[]).includes(key),
  );

  function defaultSection(key: SectionKey): ReactNode {
    switch (key) {
      case "aboutMe":
        return (
          textSpan(
            { kind: "profile", field: "bio" },
            <RichText text={profile.bio} />,
          )
        );
      case "whoIdLikeToMeet":
        return (
          textSpan(
            { kind: "profile", field: "whoIdLikeToMeet" },
            <RichText text={profile.whoIdLikeToMeet} />,
          )
        );
      case "details":
        return (
          <table className="ms-contact">
            <tbody>
              <tr>
                <th>Mood</th>
                <td>
                  {profile.moodEmoticon
                    ? textSpan(
                        { kind: "profile", field: "moodEmoticon" },
                        profile.moodEmoticon,
                      )
                    : placeholder({ kind: "profile", field: "moodEmoticon" }, "add a mood")}{" "}
                  {textSpan(
                    { kind: "profile", field: "headline" },
                    profile.headline,
                  )}
                </td>
              </tr>
              <tr>
                <th>Scene</th>
                <td>{sceneLabel(profile.scene)}</td>
              </tr>
              <tr>
                <th>Location</th>
                <td>
                  {profile.location
                    ? textSpan(
                        { kind: "profile", field: "location" },
                        profile.location,
                      )
                    : placeholder({ kind: "profile", field: "location" }, "not saying")}
                </td>
              </tr>
              <tr>
                <th>Age</th>
                <td>
                  {profile.age === null || profile.age === undefined
                    ? placeholder({ kind: "profile", field: "age" }, "—")
                    : textSpan(
                        { kind: "profile", field: "age" },
                        String(profile.age),
                      )}
                </td>
              </tr>
              <tr>
                <th>Gender</th>
                <td>
                  {profile.gender
                    ? textSpan({ kind: "profile", field: "gender" }, profile.gender)
                    : placeholder({ kind: "profile", field: "gender" }, "—")}
                </td>
              </tr>
              <tr>
                <th>Views</th>
                <td>{profile.profileViews.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        );
      case "interests":
        return (
          textSpan(
            { kind: "profile", field: "interests" },
            <RichText text={profile.interests} />,
          )
        );
      case "music":
        return (
          textSpan(
            { kind: "profile", field: "favoriteMusic" },
            <RichText text={profile.favoriteMusic} />,
          )
        );
      case "movies":
        return (
          textSpan(
            { kind: "profile", field: "favoriteMovies" },
            <RichText text={profile.favoriteMovies} />,
          )
        );
      case "tv":
        return (
          textSpan(
            { kind: "profile", field: "favoriteTv" },
            <RichText text={profile.favoriteTv} />,
          )
        );
      case "books":
        return (
          textSpan(
            { kind: "profile", field: "favoriteBooks" },
            <RichText text={profile.favoriteBooks} />,
          )
        );
      case "heroes":
        return (
          textSpan(
            { kind: "profile", field: "heroes" },
            <RichText text={profile.heroes} />,
          )
        );
      case "top8":
        return top8.length ? (
          <div className="ms-top8">
            {top8.slice(0, 8).map((friend) => (
              <div key={friend.handle} className="ms-top8-item">
                <Link to={`/profile/${friend.handle}`} style={{ textDecoration: "none" }}>
                  {friend.avatarUrl ? (
                    <img src={friend.avatarUrl} alt={friend.name} />
                  ) : (
                    <span className="ms-top8-fallback">{initialsOf(friend.name)}</span>
                  )}
                </Link>
                <div>
                  <Link to={`/profile/${friend.handle}`}>{friend.name.split(" ")[0]}</Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <span className="ms-muted">No top 8 picked yet.</span>
        );
      case "friends":
        return friendsCount ? (
          <div className="ms-muted">
            {friendsCount} friends · <Link to={`/friends`}>see them all</Link>
          </div>
        ) : (
          <span className="ms-muted">No friends yet.</span>
        );
      default:
        return null;
    }
  }

  /**
   * The handles for one box, or nothing on a published profile. The size is the
   * member's saved one, so dragging starts from what they see rather than from
   * the theme's default.
   */
  function handlesFor(key: ResizableBoxKey, label: string) {
    if (!onResizeBox) return null;
    return (
      <ResizeHandles
        boxKey={key}
        boxLabel={label}
        onResize={(size, phase) => onResizeBox(key, size, phase)}
        onSelect={() => onSelectPart?.(key)}
        onActiveChange={(active) => setResizingKey(active ? key : null)}
      />
    );
  }

  function renderBox(key: SectionKey) {
    const size = settings.layout.sizes?.[key];
    const resizable = Boolean(onResizeBox) && isResizableBoxKey(key);
    // a slot (the real comments list, the testimonial form) brings its own box;
    // size the wrapper so the published page honours the member's dimensions
    if (slots?.[key]) {
      return (
        <div
          key={key}
          id={`ms-${key}`}
          className={[
            "ms-slot-box",
            resizable ? "ms-box-resizable" : "",
            size ? "ms-box-sized" : "",
            resizingKey === key ? "ms-box-resizing" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={boxSizeStyle(size)}
        >
          {slots[key]}
          {handlesFor(key, SECTION_TITLES[key])}
        </div>
      );
    }
    const content = defaultSection(key);
    if (!content) return null;
    const draggable = Boolean(onReorderSection) && resizingKey === null;
    const dropPlace = dragging?.over === key ? dragging.place : null;
    return (
      <div
        key={key}
        id={`ms-${key}`}
        className={[
          "ms-box",
          draggable ? "ms-box-draggable" : "",
          resizable ? "ms-box-resizable" : "",
          size ? "ms-box-sized" : "",
          resizingKey === key ? "ms-box-resizing" : "",
          dragging?.from === key ? "ms-box-dragging" : "",
          dropPlace ? `ms-box-drop-${dropPlace}` : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={boxSizeStyle(size)}
        draggable={draggable || undefined}
        onDragStart={
          draggable
            ? (event: React.DragEvent<HTMLDivElement>) => {
                event.stopPropagation();
                // a drag that starts on a resize handle belongs to the resize
                const target = event.target as HTMLElement | null;
                if (target?.closest?.(".ms-resize-layer")) {
                  event.preventDefault();
                  return;
                }
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", key);
                setDragging({ from: key, over: null, place: "before" });
              }
            : undefined
        }
        onDragOver={
          draggable
            ? (event: React.DragEvent<HTMLDivElement>) => {
                if (!dragging) return;
                event.preventDefault();
                event.stopPropagation();
                event.dataTransfer.dropEffect = "move";
                const rect = event.currentTarget.getBoundingClientRect();
                const place: "before" | "after" =
                  event.clientY < rect.top + rect.height / 2 ? "before" : "after";
                setDragging((current) =>
                  current && (current.over !== key || current.place !== place)
                    ? { ...current, over: key, place }
                    : current,
                );
              }
            : undefined
        }
        onDrop={
          draggable
            ? (event: React.DragEvent<HTMLDivElement>) => {
                event.preventDefault();
                event.stopPropagation();
                const carried = event.dataTransfer.getData("text/plain");
                const from = (carried || dragging?.from || "") as SectionKey;
                const place = dragging?.place ?? "before";
                setDragging(null);
                if (!from || from === key) return;
                onReorderSection?.(from, key, place);
              }
            : undefined
        }
        onDragEnd={draggable ? () => setDragging(null) : undefined}
      >
        <div className={`ms-box-header ${cls("header") ?? ""}`} {...part("header")}>
          <span className="ms-box-title-row">
            {draggable ? (
              <span
                className="ms-drag-handle"
                aria-hidden="true"
                title="Drag to move this box"
              >
                ⠿
              </span>
            ) : null}
            <span className="ms-heading">{SECTION_TITLES[key]}</span>
          </span>
        </div>
        <div className={`ms-box-body ${cls(key) ?? ""}`} {...part(key)}>
          {content}
        </div>
        {handlesFor(key, SECTION_TITLES[key])}
      </div>
    );
  }

  const bannerTitle = settings.banner.title || profile.displayName;

  // Which side of the page a section lives on is fixed; the member's saved
  // order decides the sequence inside each column (that is what dragging in the
  // editor changes).
  const LEFT_SECTION_KEYS: SectionKey[] = [
    "details",
    "interests",
    "music",
    "movies",
    "tv",
    "books",
    "heroes",
  ];
  const leftKeys = order.filter((key) => LEFT_SECTION_KEYS.includes(key));
  const rightKeys = order.filter((key) => !LEFT_SECTION_KEYS.includes(key));

  const picture = (
    <div className={`ms-pic ${cls("profilePic") ?? ""}`} {...part("profilePic")}>
      <ProfilePicture
        key={profile.avatarUrl ?? "no-picture"}
        url={profile.avatarUrl}
        name={profile.displayName}
      />
    </div>
  );

  const playerSize = settings.layout.sizes?.musicPlayer;
  const player =
    tracks.length === 0 || settings.musicPlayer.skin === "hidden" || hidePlayer
      ? null
      : (
          <div
            id="ms-player-area"
            className={`ms-player-wrap ${
              onResizeBox ? "ms-box-resizable" : ""
            } ${playerSize ? "ms-box-sized" : ""} ${
              resizingKey === "musicPlayer" ? "ms-box-resizing" : ""
            } ${cls("musicPlayer") ?? ""}`
              .replace(/\s+/g, " ")
              .trim()}
            style={boxSizeStyle(playerSize)}
            {...part("musicPlayer")}
          >
            <MusicPlayer
              tracks={tracks}
              skin={settings.musicPlayer.skin}
              label={settings.musicPlayer.label}
              autoPlay={autoPlayMusic}
              controls={settings.musicPlayer.controls}
            />
            {handlesFor("musicPlayer", "Music player")}
          </div>
        );

  const contactSize = settings.layout.sizes?.contactBox;
  const contact = settings.layout.showContactBox ? (
    <div
      className={`ms-box${onResizeBox ? " ms-box-resizable" : ""}${
        contactSize ? " ms-box-sized" : ""
      }${resizingKey === "contactBox" ? " ms-box-resizing" : ""}`}
      style={boxSizeStyle(contactSize)}
      key="contact"
      id="ms-contact"
    >
      <div className={`ms-box-header ${cls("header") ?? ""}`} {...part("header")}>
        <span className="ms-heading">Contacting {profile.displayName.split(" ")[0]}</span>
      </div>
      <div className={`ms-box-body ${cls("contactBox") ?? ""}`} {...part("contactBox")}>
        <table className="ms-contact">
          <tbody>
            <tr>
              <th>Handle</th>
              <td>@{profile.handle}</td>
            </tr>
            <tr>
              <th>Mood</th>
              <td>
                {profile.moodEmoticon ? `${profile.moodEmoticon} ` : ""}
                {settings.effects.marqueeMood ? (
                  <span className="retro-marquee" style={{ display: "inline-block", maxWidth: "100%" }}>
                    <span>{profile.headline}</span>
                  </span>
                ) : (
                  profile.headline
                )}
              </td>
            </tr>
            {profile.showOnlineStatus === false ? null : (
              <tr>
                <th>Last login</th>
                <td>
                  <span className="ms-muted">{timeAgo(profile.lastActiveAt)}</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {slots?.contactBox}
      </div>
      {handlesFor("contactBox", "Contact box")}
    </div>
  ) : null;

  const decorations = settings.decorations.map((decoration) => {
    const style: React.CSSProperties = {
      left: `${decoration.x}%`,
      top: `${decoration.y}%`,
      opacity: decoration.opacity,
      transform: `rotate(${decoration.rotate}deg)`,
      animation:
        decoration.animation === "float"
          ? "ms-float 6s ease-in-out infinite"
          : decoration.animation === "spin"
            ? "ms-spin 12s linear infinite"
            : decoration.animation === "sparkle"
              ? "ms-sparkle 1.6s ease-in-out infinite"
              : "none",
    };
    if (decoration.kind === "image") {
      return (
        <img
          key={decoration.id}
          className={`ms-deco ${cls("decoration") ?? ""}`}
          src={decoration.value}
          alt=""
          style={{ ...style, width: decoration.size }}
        />
      );
    }
    // Pixel art, not a font glyph: the same drawing on every machine, and the
    // emoji earlier themes were saved with now render as their sprite too.
    const art = pixelDecorFor(decoration.value);
    if (art) {
      return (
        <img
          key={decoration.id}
          className={`ms-deco ms-deco-pixel ${cls("decoration") ?? ""}`}
          src={art.src}
          alt={art.label}
          style={{ ...style, width: decoration.size, height: decoration.size }}
        />
      );
    }
    return (
      <span
        key={decoration.id}
        className={`ms-deco ${cls("decoration") ?? ""}`}
        style={{ ...style, fontSize: decoration.size, lineHeight: 1 }}
      >
        {decoration.value}
      </span>
    );
  });

  const customHtml = sanitizeCustomHtml(settings.customHtml);
  const customJs = sanitizeProfileJs(settings.customJs ?? "");
  // old saved layouts predate the placement option: keep their box at the end
  const customPlacement = settings.layout.customHtmlPosition ?? "bottom";
  const customBox = customHtml || customJs ? (
    <div
      id="ms-customHtml"
      className={`ms-box${onResizeBox ? " ms-box-resizable" : ""}${
        settings.layout.sizes?.customHtml ? " ms-box-sized" : ""
      }${resizingKey === "customHtml" ? " ms-box-resizing" : ""}`}
      style={boxSizeStyle(settings.layout.sizes?.customHtml)}
    >
      <div className="ms-box-header">My own HTML</div>
      {/* A profile with a script renders in an isolated frame, because a
          script may only run where it cannot reach this app. Profiles without
          one keep the inline rendering (and click-to-edit). */}
      {customJs.trim() ? (
        <div className="ms-box-body ms-custom-html">
          <ProfileSandbox
            html={customHtml}
            css={settings.advancedCss}
            js={customJs}
            title="My profile"
            minHeight={160}
          />
        </div>
      ) : (
        /* a div, not a span: member HTML is allowed to contain blocks */
        textSpan(
          { kind: "layout", field: "customHtml" },
          <div dangerouslySetInnerHTML={{ __html: customHtml }} />,
          "ms-box-body ms-custom-html",
          "div",
        )
      )}
      {handlesFor("customHtml", "My own HTML")}
    </div>
  ) : null;

  const hearts = settings.effects.fallingHearts ? (
    <div className="ms-falling-hearts">
      {Array.from({ length: 12 }).map((_, index) => (
        <span
          key={index}
          style={{
            left: `${index * 8.4 + 3}%`,
            animationDuration: `${7 + (index % 5)}s`,
            animationDelay: `${(index * 0.7).toFixed(1)}s`,
          }}
        >
          ♥
        </span>
      ))}
    </div>
  ) : null;

  // Only sections that are actually on this profile become tabs; the strip is
  // never a row of dead links.
  const tabKeys = order.filter((key) =>
    (["aboutMe", "music", "top8", "friends", "comments"] as SectionKey[]).includes(key),
  );

  return (
    <div
      className="ms-profile"
      data-ms-variant={settings.design.variant}
      data-ms-texture={settings.design.texture}
      data-ms-skin={settings.musicPlayer.skin}
      style={{ position: "relative" }}
    >
      {/* CSS comes from the server: values are validated, selectors are scoped to .ms-profile */}
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className={`ms-page-bg ${cls("background") ?? ""}`} {...part("background")}>
        <div className={`ms-profile-body ${cls("text") ?? ""}`} {...part("text")}>
          {hearts}
          {decorations}
          <div className={`ms-banner ${cls("banner") ?? ""}`} {...part("banner")}>
            <div
              className={`ms-banner-title ${
                settings.effects.glitterText ? "ms-glitter" : ""
              }`}
            >
              {textSpan({ kind: "layout", field: "banner.title" }, bannerTitle)}
            </div>
          </div>

          {customPlacement === "top" ? (
            <div style={{ padding: "8px 8px 0" }}>{customBox}</div>
          ) : null}

          <div style={{ padding: 8 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: 6,
                flexWrap: "wrap",
                marginBottom: 6,
              }}
            >
              <span
                className="ms-heading"
                style={{ fontSize: 16, fontWeight: "bold" }}
              >
                {textSpan(
                  { kind: "profile", field: "displayName" },
                  profile.displayName,
                )}
                <span style={{ fontSize: 10, fontWeight: "normal" }}>
                  {" "}
                  · @{profile.handle}
                </span>
              </span>
              <span className="ms-muted" style={{ fontSize: 10 }}>
                {textSpan({ kind: "profile", field: "headline" }, profile.headline)}
              </span>
            </div>

            {tabKeys.length > 1 ? (
              <nav className="ms-tabs" aria-label="Profile sections">
                {tabKeys.map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`ms-tab${activeTab === key ? " is-active" : ""}`}
                    aria-current={activeTab === key ? "true" : undefined}
                    onClick={() => jumpTo(key)}
                  >
                    {SECTION_TITLES[key]}
                  </button>
                ))}
              </nav>
            ) : null}

            {settings.musicPlayer.position === "top" ? (
              <div style={{ marginBottom: 8 }}>{player}</div>
            ) : null}

            {settings.layout.columns === 1 ? (
              <>
                <div style={{ marginBottom: 8 }}>
                  {picture}
                  {settings.musicPlayer.position === "left" ? player : null}
                  {contact}
                  {customPlacement === "left" ? customBox : null}
                </div>
                <div>
                  {rightKeys.map(renderBox)}
                  {leftKeys.map(renderBox)}
                  {settings.musicPlayer.position === "right" ? player : null}
                </div>
              </>
            ) : (
              <div className="ms-columns">
                <div className="ms-column" style={{ flex: "0 0 24%", minWidth: 170 }}>
                  {picture}
                  {/* "top" already rendered the player above the columns: rendering
                      it here too would mount a second audio element */}
                  {settings.musicPlayer.position === "left" ? player : null}
                  {contact}
                  {customPlacement === "left" ? customBox : null}
                  {leftKeys.map(renderBox)}
                </div>
                <div className="ms-column" style={{ flex: "1 1 auto", minWidth: 0 }}>
                  {rightKeys.map(renderBox)}
                  {settings.musicPlayer.position === "right" ? player : null}
                </div>
              </div>
            )}

            {/* member-written HTML, scrubbed before it ever reaches the DOM */}
            {customPlacement === "bottom" ? customBox : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export { SECTION_TITLES };
