import { Toaster } from "@/components/ui/sonner";
import { Shell } from "@/components/Shell";
import { RequireUser } from "@/components/RequireUser";
import { CONVEX_URL } from "@/lib/convexBackend";
import { initSiteTheme } from "@/lib/siteTheme";
import { VlyToolbar } from "../vly-toolbar-readonly.tsx";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import React, { StrictMode, useEffect, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router";
import "./index.css";
// the bones of a member's page, shared with the preview iframes (see the file)
import "./styles/profileFrame.css";

const Home = lazy(() => import("./pages/Home.tsx"));
const Login = lazy(() => import("./pages/Login.tsx"));
const Signup = lazy(() => import("./pages/Signup.tsx"));
const Browse = lazy(() => import("./pages/Browse.tsx"));
const Search = lazy(() => import("./pages/Search.tsx"));
const Friends = lazy(() => import("./pages/Friends.tsx"));
const Messages = lazy(() => import("./pages/Messages.tsx"));
const Bulletins = lazy(() => import("./pages/Bulletins.tsx"));
const Blogs = lazy(() => import("./pages/Blogs.tsx"));
const BlogPost = lazy(() => import("./pages/BlogPost.tsx"));
const Groups = lazy(() => import("./pages/Groups.tsx"));
const Group = lazy(() => import("./pages/Group.tsx"));
const Events = lazy(() => import("./pages/Events.tsx"));
const Music = lazy(() => import("./pages/Music.tsx"));
const Videos = lazy(() => import("./pages/Videos.tsx"));
const Themes = lazy(() => import("./pages/Themes.tsx"));
const ThemeDetail = lazy(() => import("./pages/ThemeDetail.tsx"));
const Creator = lazy(() => import("./pages/Creator.tsx"));
const Editor = lazy(() => import("./pages/Editor.tsx"));
const Learn = lazy(() => import("./pages/Learn.tsx"));
const Moderation = lazy(() => import("./pages/Moderation.tsx"));
const Admin = lazy(() => import("./pages/Admin.tsx"));
const Settings = lazy(() => import("./pages/Settings.tsx"));
const Appearance = lazy(() => import("./pages/Appearance.tsx"));
const Me = lazy(() => import("./pages/Me.tsx"));
const Profile = lazy(() => import("./pages/Profile.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

function RouteLoading() {
  return (
    <div className="retro-box">
      <div className="retro-box-title">
        <span>Loading</span>
      </div>
      <div className="retro-box-body">
        Loading… <span className="retro-meta">(56k modem noises)</span>
      </div>
    </div>
  );
}

/** Every page sits inside the 2006 shell: hello bar, logo, blue nav, footer. */
function ShellLayout() {
  return (
    <Shell>
      <Suspense fallback={<RouteLoading />}>
        <Outlet />
      </Suspense>
    </Shell>
  );
}

class ToolbarErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: Error) {
    console.warn("[VlyToolbar] Caught error, toolbar disabled:", err.message);
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

/**
 * A page chunk that cannot be fetched means the tab is running an older index
 * than the one the server has: every deploy renames the hashed files, so the
 * old name answers with the HTML fallback and the browser refuses to run it.
 * One reload picks up the current index (it is served must-revalidate), so the
 * error heals itself instead of stranding the visitor on an error screen.
 */
const CHUNK_LOAD_ERROR =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i;
const CHUNK_RELOAD_KEY = "freeretro:chunk-reload";

/** Hard guard so runtime errors never leave the preview as a blank page. */
class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string; stack: string }
> {
  state = { hasError: false, message: "", stack: "" };
  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error.message || "Unknown runtime error",
      stack: error.stack || "",
    };
  }
  componentDidCatch(err: Error) {
    console.error("[Preview] Root crash:", err);
    const message = err?.message ?? "";
    if (!CHUNK_LOAD_ERROR.test(message)) return;
    // at most one automatic reload every few seconds, so a genuinely broken
    // deploy can never leave the tab reloading in a loop
    let last = 0;
    try {
      last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? 0) || 0;
    } catch {
      // storage can be blocked; a reload is still worth one attempt
    }
    if (Date.now() - last < 15000) return;
    try {
      sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    window.location.reload();
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 16, fontFamily: "Verdana, sans-serif", fontSize: 12 }}>
          <div className="retro-box">
            <div className="retro-box-title">
              <span>Something broke</span>
            </div>
            <div className="retro-box-body">
              <p style={{ marginTop: 0 }}>{this.state.message}</p>
              <pre
                style={{
                  fontSize: 10,
                  maxHeight: 180,
                  overflow: "auto",
                  background: "#f7f7f7",
                  border: "1px solid #cccccc",
                  padding: 6,
                }}
              >
                {this.state.stack}
              </pre>
              <a href="/">Go back home</a>{" · "}
              <a href={window.location.href}>Reload this page</a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Shared deployment: the .app site and the .dev preview read and write the same
// accounts, profiles, friends, messages and media.
const convex = new ConvexReactClient(CONVEX_URL);

function RouteSyncer() {
  const location = useLocation();
  useEffect(() => {
    window.parent.postMessage(
      { type: "iframe-route-change", path: location.pathname },
      "*",
    );
  }, [location.pathname]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "navigate") {
        if (event.data.direction === "back") window.history.back();
        if (event.data.direction === "forward") window.history.forward();
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return null;
}

// global light/dark shell, independent of each profile's own design
initSiteTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RootErrorBoundary>
      <ToolbarErrorBoundary>
        <VlyToolbar />
      </ToolbarErrorBoundary>
      <ConvexAuthProvider client={convex}>
        <BrowserRouter>
          <RouteSyncer />
          <Routes>
            <Route element={<ShellLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/browse" element={<Browse />} />
              <Route path="/search" element={<Search />} />
              <Route
                path="/friends"
                element={
                  <RequireUser
                    title="Friends & Top 8"
                    description="Your friends, requests and Top 8 live here. Log in to arrange them."
                  >
                    <Friends />
                  </RequireUser>
                }
              />
              <Route
                path="/messages"
                element={
                  <RequireUser
                    title="Mail"
                    description="Private messages are only visible to the people in the conversation."
                  >
                    <Messages />
                  </RequireUser>
                }
              />
              <Route path="/bulletins" element={<Bulletins />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blogs/:postId" element={<BlogPost />} />
              <Route path="/groups" element={<Groups />} />
              <Route path="/groups/:groupId" element={<Group />} />
              <Route path="/events" element={<Events />} />
              <Route path="/music" element={<Music />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/themes" element={<Themes />} />
              <Route path="/themes/:themeId" element={<ThemeDetail />} />
              <Route path="/creator/:handle" element={<Creator />} />
              <Route
                path="/editor"
                element={
                  <RequireUser
                    title="Edit profile"
                    description="The layout editor saves to your own profile, so it needs an account."
                  >
                    <Editor />
                  </RequireUser>
                }
              />
              <Route path="/learn" element={<Learn />} />
              <Route
                path="/admin"
                element={
                  <RequireUser
                    title="Admin panel"
                    description="Site administration is limited to the RetroSpace admins."
                  >
                    <Admin />
                  </RequireUser>
                }
              />
              <Route
                path="/moderation"
                element={
                  <RequireUser
                    title="Moderation queue"
                    description="Reports about profiles, layouts and posts are reviewed by signed-in members."
                  >
                    <Moderation />
                  </RequireUser>
                }
              />
              <Route path="/appearance" element={<Appearance />} />
              <Route
                path="/settings"
                element={
                  <RequireUser
                    title="Account settings"
                    description="Change your details, privacy, photos and account here."
                  >
                    <Settings />
                  </RequireUser>
                }
              />
              <Route
                path="/me"
                element={
                  <RequireUser
                    title="My page"
                    description="Your profile, layouts and notifications live here."
                  >
                    <Me />
                  </RequireUser>
                }
              />
              <Route path="/profile/:handle" element={<Profile />} />
              <Route path="/u/:handle" element={<Profile />} />
              <Route path="/:handle" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster />
      </ConvexAuthProvider>
    </RootErrorBoundary>
  </StrictMode>,
);
