import { SiteThemeSync } from "@/components/SiteThemeSync";
import { useSession } from "@/lib/session";
import { useSiteTheme } from "@/lib/siteTheme";
import { getSiteTheme } from "@/lib/siteThemes";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useState, type ReactNode } from "react";
import { Avatar, TextInput } from "@/components/retro";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/browse", label: "Browse" },
  { to: "/search", label: "Search" },
  { to: "/friends", label: "Friends" },
  { to: "/messages", label: "Mail" },
  { to: "/music", label: "Music" },
  { to: "/videos", label: "Video" },
  { to: "/blogs", label: "Blog" },
  { to: "/groups", label: "Groups" },
  { to: "/events", label: "Events" },
  { to: "/bulletins", label: "Bulletins" },
  { to: "/themes", label: "Themes" },
  { to: "/learn", label: "Learn" },
];

export function Shell({ children }: { children: ReactNode }) {
  const { profile, badges, signOut, isAdmin } = useSession();
  const { theme: siteTheme } = useSiteTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [term, setTerm] = useState("");
  const currentTheme = getSiteTheme(siteTheme);

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    if (!term.trim()) return;
    navigate(`/search?q=${encodeURIComponent(term.trim())}`);
  }

  function handleSignOut() {
    void signOut().then(() => navigate("/"));
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <SiteThemeSync />
      {/* hello bar */}
      <div className="shell-strip" style={{ fontSize: 10 }}>
        <div
          className="retro-page"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            padding: "3px 8px",
            flexWrap: "wrap",
          }}
        >
          <div>
            {profile ? (
              <>
                Hello, <Link to={`/profile/${profile.handle}`}>{profile.handle}</Link>
                {"! "}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="retro-linkish"
                  style={{ padding: 0 }}
                >
                  Log Out
                </button>
                {" · "}
                <Link to="/settings">Account Settings</Link>
                {" · "}
                <Link to="/editor">Edit Profile</Link>
              </>
            ) : (
              <>
                Welcome to RetroSpace (guest) ·{" "}
                <Link to="/login">Log In</Link> · <Link to="/signup">Sign Up</Link>
              </>
            )}
          </div>
          <div className="shell-muted">
            {profile
              ? `Mail (${badges.messages}) · Friend Requests (${badges.friendRequests}) · Alerts (${badges.notifications})`
              : "Best viewed in Internet Explorer 6 at 1024×768"}
          </div>
        </div>
      </div>

      {/* logo header */}
      <div className="shell-masthead">
        <div
          className="retro-page"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "8px",
            flexWrap: "wrap",
          }}
        >
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}>
            <span
              className="shell-logo"
              style={{
                fontWeight: "bold",
                fontSize: 18,
                padding: "2px 8px",
                letterSpacing: 1,
              }}
            >
              RS
            </span>
            <span className="shell-wordmark">
              <span style={{ fontSize: 22, fontWeight: "bold", letterSpacing: 2 }}>
                RetroSpace
              </span>
              <span className="shell-tagline">
                a place for friends · since 2006 (in spirit)
              </span>
            </span>
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <form onSubmit={handleSearch} style={{ display: "flex", gap: 3 }}>
              <TextInput
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Search members, interests…"
                style={{ width: 170 }}
                aria-label="Search"
              />
              <button type="submit" className="retro-btn">
                Search
              </button>
            </form>
            <NavLink
              to="/appearance"
              className="retro-btn"
              title={`Website theme: ${currentTheme.name} — open the theme gallery`}
            >
              <span
                className="theme-swatch"
                style={{ background: currentTheme.vars["--site-primary-bg"] }}
                aria-hidden="true"
              />
              {currentTheme.name}
            </NavLink>
            {profile ? (
              <Link
                to={`/profile/${profile.handle}`}
                style={{ display: "flex", alignItems: "center", gap: 5, textDecoration: "none" }}
              >
                <Avatar name={profile.displayName} url={profile.avatarUrl} size={32} />
                <span style={{ fontSize: 10 }}>
                  {profile.displayName}
                  <br />
                  <span className="shell-muted">{profile.moodEmoticon} mood</span>
                </span>
              </Link>
            ) : (
              <Link to="/signup" className="retro-btn retro-btn-primary">
                Sign Up Free
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* blue nav */}
      <div className="retro-navbar">
        <div className="retro-page" style={{ display: "flex", flexWrap: "wrap" }}>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                isActive || (item.to === "/themes" && location.pathname.startsWith("/themes"))
                  ? "active"
                  : ""
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isAdmin ? (
            <NavLink
              to="/admin"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              Admin
            </NavLink>
          ) : null}
          {profile ? (
            <>
              <NavLink
                to="/editor"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                Edit Profile
              </NavLink>
              <NavLink
                to="/settings"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                Settings
              </NavLink>
            </>
          ) : null}
        </div>
      </div>

      <div style={{ flex: "1 1 auto", paddingTop: 8, paddingBottom: 8 }}>
        <div className="retro-page">{children}</div>
      </div>

      <div className="retro-footer">
        <div>
          <Link to="/browse">Browse</Link> · <Link to="/themes">Layouts</Link> ·{" "}
          <Link to="/learn">Learn CSS</Link> · <Link to="/bulletins">Bulletins</Link> ·{" "}
          <Link to="/groups">Groups</Link> · <Link to="/events">Events</Link> ·{" "}
          <Link to="/music">Music</Link>
        </div>
        <div style={{ marginTop: 4 }}>
          © 2006–2026 RetroSpace — an original fan-made tribute, not affiliated
          with any company. Your page, your rules. Be nice in the comments.
        </div>
      </div>
    </div>
  );
}
