import type { ThemeSettings } from "@/convex/lib/themeCore";

/**
 * A genuine miniature of a profile, drawn from the same settings the full page
 * uses. It is intentionally DOM/CSS only (no iframe per card), so a gallery of
 * seventy themes stays fast while every card still shows its own banner,
 * picture frame, panels, tabs and music player.
 */
export function ThemeThumb({
  settings,
  name = "Vesper Kane",
}: {
  settings: ThemeSettings;
  name?: string;
}) {
  const s = settings;
  const radius = Math.min(18, Math.max(0, s.boxes.radius));
  const bannerBackground =
    s.banner.imageUrl &&
    /gradient\(/i.test(s.banner.imageUrl) &&
    !/url\(/i.test(s.banner.imageUrl)
      ? s.banner.imageUrl
      : undefined;
  const playerBg =
    s.musicPlayer.skin === "mono"
      ? "#ffffff"
      : s.musicPlayer.skin === "matrix"
        ? "#020a04"
        : s.musicPlayer.skin === "sakura"
          ? "#ffe6ef"
          : s.musicPlayer.skin === "cozy"
            ? "#f4e8d5"
            : s.musicPlayer.skin === "chrome"
              ? "#dbe2e9"
              : s.colors.headerFrom;
  const playerFg =
    s.musicPlayer.skin === "mono"
      ? "#111111"
      : s.musicPlayer.skin === "matrix"
        ? "#b6ffc4"
        : s.musicPlayer.skin === "sakura"
          ? "#5b2139"
          : s.musicPlayer.skin === "cozy"
            ? "#432f20"
            : s.musicPlayer.skin === "chrome"
              ? "#14171c"
              : s.colors.headerText;

  const lines = (widths: string[]) => (
    <span className="theme-thumb-lines" aria-hidden="true">
      {widths.map((width, index) => (
        <span key={index} style={{ width, background: s.colors.muted }} />
      ))}
    </span>
  );

  const panel = (title: string, widths: string[], key: string) => (
    <div
      key={key}
      className="theme-thumb-panel"
      style={{
        background: s.colors.boxBg,
        border: `${Math.max(1, s.boxes.borderWidth)}px ${s.boxes.borderStyle} ${s.colors.boxBorder}`,
        borderRadius: radius,
        boxShadow: s.boxes.shadow ? "2px 2px 0 rgba(0,0,0,0.18)" : undefined,
      }}
    >
      <div
        className="theme-thumb-panel-head"
        style={{
          background: `linear-gradient(180deg, ${s.colors.headerFrom}, ${s.colors.headerTo})`,
          color: s.colors.headerText,
          borderRadius: radius ? `${radius}px ${radius}px 0 0` : 0,
          fontFamily: s.fonts.heading,
        }}
      >
        {title}
      </div>
      <div className="theme-thumb-panel-body">{lines(widths)}</div>
    </div>
  );

  return (
    <div
      className="theme-thumb"
      data-variant={s.design.variant}
      data-skin={s.musicPlayer.skin}
      style={{
        background: s.background.color,
        color: s.colors.text,
        fontFamily: s.fonts.body,
        fontSize: Math.max(8, Math.min(11, s.fonts.size)),
      }}
      aria-hidden="true"
    >
      <div
        className="theme-thumb-banner"
        style={{
          height: Math.max(34, Math.min(64, s.banner.height / 2)),
          background: bannerBackground,
          backgroundImage: bannerBackground
            ? undefined
            : s.banner.imageUrl
              ? `url("${s.banner.imageUrl}")`
              : `linear-gradient(120deg, ${s.colors.headerFrom}, ${s.colors.headerTo})`,
          backgroundPosition: s.banner.position ?? "center center",
          backgroundSize:
            (s.banner.scale ?? 100) > 100 ? `${s.banner.scale}%` : "cover",
          color: s.banner.titleColor,
          fontFamily: s.banner.titleFont,
          textAlign: s.banner.align,
        }}
      >
        {s.banner.title || name}
      </div>

      <div className="theme-thumb-tabs" style={{ borderColor: s.colors.boxBorder }}>
        {["About me", "Music", "Friends"].map((tab, index) => (
          <span
            key={tab}
            className={index === 0 ? "is-active" : ""}
            style={
              index === 0
                ? {
                    background: `linear-gradient(180deg, ${s.colors.headerFrom}, ${s.colors.headerTo})`,
                    color: s.colors.headerText,
                    fontFamily: s.fonts.heading,
                  }
                : { color: s.colors.muted, fontFamily: s.fonts.heading }
            }
          >
            {tab}
          </span>
        ))}
      </div>

      <div className="theme-thumb-body">
        <div className="theme-thumb-side">
          <div
            className="theme-thumb-pic"
            style={{
              border: `3px solid ${s.profilePic.border}`,
              borderRadius: s.profilePic.rounded ? "50%" : Math.min(14, radius),
              background: `linear-gradient(160deg, ${s.colors.headerFrom}, ${s.colors.headerTo})`,
              color: s.colors.headerText,
            }}
          >
            VK
          </div>
          {panel("Details", ["76%", "58%", "66%"], "details")}
          <div
            className="theme-thumb-player"
            style={{
              background: playerBg,
              color: playerFg,
              borderColor: s.colors.accent,
            }}
          >
            <span className="theme-thumb-cover" style={{ borderColor: playerFg }}>
              ♪
            </span>
            <span className="theme-thumb-player-text">
              <b>{s.musicPlayer.label || "My profile song"}</b>
              <span>Helena — MCR</span>
              <span className="theme-thumb-bar" style={{ borderColor: playerFg }}>
                <i style={{ width: "42%", background: s.colors.accent }} />
              </span>
            </span>
          </div>
        </div>
        <div className="theme-thumb-main">
          {panel("About me", ["92%", "86%", "74%", "90%", "62%"], "about")}
          {panel("General interests", ["84%", "72%", "88%"], "interests")}
          {panel("Top 8 friends", ["64%", "78%"], "top8")}
        </div>
      </div>
    </div>
  );
}
