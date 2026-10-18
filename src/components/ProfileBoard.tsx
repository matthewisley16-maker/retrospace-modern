import {
  SECTION_KEYS,
  sanitizeCustomHtml,
  type SectionKey,
  type ThemeSettings,
} from "@/convex/lib/themeCore";
import { initialsOf, sceneLabel, timeAgo } from "@/lib/format";
import {
  sameTextTarget,
  textLabel,
  type TextTarget,
} from "@/lib/editableText";
import { MusicPlayer, type Track } from "@/components/MusicPlayer";
import type { ReactNode } from "react";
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

function MultiLine({ text }: { text?: string }) {
  if (!text) return <span className="ms-muted">Not filled in yet.</span>;
  return (
    <>
      {text.split("\n").map((line, index) => (
        <span key={index}>
          {line || "\u00a0"}
          <br />
        </span>
      ))}
    </>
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
  slots,
  onSelectPart,
  selectedPart,
  onEditText,
  editingText,
}: {
  profile: BoardProfile;
  settings: ThemeSettings;
  css: string;
  tracks: Track[];
  top8: BoardFriend[];
  friendsCount: number;
  /** the member hid their player without clearing the selected song */
  hidePlayer?: boolean;
  slots?: Partial<Record<SectionKey | "contactBox", ReactNode>>;
  onSelectPart?: (part: string) => void;
  selectedPart?: string | null;
  /** editor only: clicking a piece of text edits it in place */
  onEditText?: (target: TextTarget) => void;
  editingText?: TextTarget | null;
}) {
  const selectable = Boolean(onSelectPart);

  /**
   * Click-to-edit text. Renders a plain span for visitors (no handler, no
   * outline, no cursor) and a labelled, focusable one inside the editor.
   */
  function textSpan(
    target: TextTarget,
    children: React.ReactNode,
    className?: string,
  ) {
    if (!onEditText) return <span className={className}>{children}</span>;
    const active = sameTextTarget(editingText, target);
    return (
      <span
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
      </span>
    );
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
            <MultiLine text={profile.bio} />,
          )
        );
      case "whoIdLikeToMeet":
        return (
          textSpan(
            { kind: "profile", field: "whoIdLikeToMeet" },
            <MultiLine text={profile.whoIdLikeToMeet} />,
          )
        );
      case "details":
        return (
          <table className="ms-contact">
            <tbody>
              <tr>
                <th>Mood</th>
                <td>
                  {profile.moodEmoticon ? `${profile.moodEmoticon} ` : ""}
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
                <td>{profile.location || "not saying"}</td>
              </tr>
              <tr>
                <th>Age</th>
                <td>{profile.age ?? "—"}</td>
              </tr>
              <tr>
                <th>Gender</th>
                <td>{profile.gender || "—"}</td>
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
            <MultiLine text={profile.interests} />,
          )
        );
      case "music":
        return (
          textSpan(
            { kind: "profile", field: "favoriteMusic" },
            <MultiLine text={profile.favoriteMusic} />,
          )
        );
      case "movies":
        return (
          textSpan(
            { kind: "profile", field: "favoriteMovies" },
            <MultiLine text={profile.favoriteMovies} />,
          )
        );
      case "tv":
        return (
          textSpan(
            { kind: "profile", field: "favoriteTv" },
            <MultiLine text={profile.favoriteTv} />,
          )
        );
      case "books":
        return (
          textSpan(
            { kind: "profile", field: "favoriteBooks" },
            <MultiLine text={profile.favoriteBooks} />,
          )
        );
      case "heroes":
        return (
          textSpan(
            { kind: "profile", field: "heroes" },
            <MultiLine text={profile.heroes} />,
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

  function renderBox(key: SectionKey) {
    if (slots?.[key]) return slots[key];
    const content = defaultSection(key);
    if (!content) return null;
    return (
      <div className="ms-box" key={key}>
        <div className={`ms-box-header ${cls("header") ?? ""}`} {...part("header")}>
          <span className="ms-heading">{SECTION_TITLES[key]}</span>
        </div>
        <div className={`ms-box-body ${cls(key) ?? ""}`} {...part(key)}>
          {content}
        </div>
      </div>
    );
  }

  const bannerTitle = settings.banner.title || profile.displayName;

  const leftKeys: SectionKey[] = [
    "details",
    "interests",
    "music",
    "movies",
    "tv",
    "books",
    "heroes",
  ];
  const rightKeys = order.filter((key) => !leftKeys.includes(key));

  const picture = (
    <div className={`ms-pic ${cls("profilePic") ?? ""}`} {...part("profilePic")}>
      {profile.avatarUrl ? (
        <img src={profile.avatarUrl} alt={profile.displayName} />
      ) : (
        <div
          className="ms-pic-fallback"
          style={{ width: "100%", aspectRatio: "1 / 1", fontSize: 46 }}
        >
          {initialsOf(profile.displayName)}
        </div>
      )}
    </div>
  );

  const player =
    tracks.length === 0 || settings.musicPlayer.skin === "hidden" || hidePlayer
      ? null
      : (
          <div className={cls("musicPlayer")} {...part("musicPlayer")}>
            <MusicPlayer
              tracks={tracks}
              skin={settings.musicPlayer.skin}
              label={settings.musicPlayer.label}
            />
          </div>
        );

  const contact = settings.layout.showContactBox ? (
    <div className="ms-box" key="contact">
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

  return (
    <div className="ms-profile" style={{ position: "relative" }}>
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

            {settings.musicPlayer.position === "top" ? (
              <div style={{ marginBottom: 8 }}>{player}</div>
            ) : null}

            {settings.layout.columns === 1 ? (
              <>
                <div style={{ marginBottom: 8 }}>
                  {picture}
                  {settings.musicPlayer.position === "left" ? player : null}
                  {contact}
                </div>
                <div>
                  {rightKeys.map(renderBox)}
                  {leftKeys.map(renderBox)}
                  {settings.musicPlayer.position === "right" ? player : null}
                </div>
              </>
            ) : (
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <div style={{ flex: "0 0 24%", minWidth: 170 }}>
                  {picture}
                  {settings.musicPlayer.position !== "right" ? player : null}
                  {contact}
                  {leftKeys.map(renderBox)}
                </div>
                <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                  {rightKeys.map(renderBox)}
                  {settings.musicPlayer.position === "right" ? player : null}
                </div>
              </div>
            )}

            {/* member-written HTML, scrubbed before it ever reaches the DOM */}
            {customHtml ? (
              <div className="ms-box">
                <div className="ms-box-header">My own HTML</div>
                {textSpan(
                  { kind: "layout", field: "customHtml" },
                  <span dangerouslySetInnerHTML={{ __html: customHtml }} />,
                  "ms-box-body ms-custom-html",
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export { SECTION_TITLES };
