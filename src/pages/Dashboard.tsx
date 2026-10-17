import { ProfileAvatar, Wordmark } from "@/components/social";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { sceneOf } from "@/lib/scene";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowUpRight,
  House,
  LogOut,
  Megaphone,
  Settings2,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { toast } from "sonner";

const navItems = [
  { to: "/dashboard", label: "Home", icon: House, end: true },
  { to: "/dashboard/scene", label: "The scene", icon: Users, end: false },
  { to: "/dashboard/bulletins", label: "Bulletins", icon: Megaphone, end: false },
  { to: "/dashboard/me", label: "Edit profile", icon: Settings2, end: false },
];

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Wordmark />
        <span className="size-4 animate-spin rounded-full border border-white/20 border-t-primary" />
        <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
          loading your page…
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const me = useQuery(api.social.current);
  const ensure = useMutation(api.social.ensure);
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const attempted = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (me !== null || attempted.current) return;
    attempted.current = true;
    ensure()
      .catch((error) => {
        setFailed(true);
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not set up your profile.",
        );
      });
  }, [me, ensure]);

  const retry = () => {
    setFailed(false);
    attempted.current = true;
    ensure().catch(() => {
      setFailed(true);
      toast.error("Still couldn't reach the server. Try again in a moment.");
    });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (me === undefined || me === null) {
    if (failed) {
      return (
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="max-w-sm text-center">
            <Wordmark className="justify-center" />
            <h1 className="mt-6 text-xl font-semibold">The scene is loading slowly.</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We couldn't finish setting up your profile. Give it another go.
            </p>
            <Button className="mt-5" onClick={retry}>
              Try again
            </Button>
          </div>
        </div>
      );
    }
    return <LoadingScreen />;
  }

  const scene = sceneOf(me.scene);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border/60 bg-sidebar/80 lg:flex">
        <div className="flex h-16 items-center border-b border-border/60 px-6">
          <Link to="/dashboard">
            <Wordmark />
          </Link>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto px-3 py-6">
          <p className="label-eyebrow px-3">your space</p>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                    isActive
                      ? "bg-white/[0.06] text-foreground"
                      : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={`size-4 ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`}
                    />
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="mt-8 rounded-xl border border-border/60 bg-white/[0.02] p-3.5">
            <p className="font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
              your scene
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium">
              <span className="text-primary">{scene.glyph}</span>
              {scene.label}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              {scene.blurb}
            </p>
            <Link
              to={`/dashboard/u/${me.handle}`}
              className="mt-3 inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase transition hover:text-foreground"
            >
              view public page
              <ArrowUpRight className="size-3" />
            </Link>
          </div>

          <div className="mt-auto space-y-1 pt-8">
            <Link
              to={`/dashboard/u/${me.handle}`}
              className="flex items-center gap-3 rounded-xl border border-border/60 bg-white/[0.02] p-3 transition hover:bg-white/[0.04]"
            >
              <ProfileAvatar
                name={me.displayName}
                accent={me.accent}
                size={36}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {me.displayName}
                </span>
                <span className="block truncate font-mono text-[10px] text-muted-foreground">
                  @{me.handle}
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-white/[0.04] hover:text-foreground"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {/* mobile header */}
        <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link to="/dashboard">
              <Wordmark />
            </Link>
            <div className="flex items-center gap-2">
              <Link to={`/dashboard/u/${me.handle}`} aria-label="View profile">
                <ProfileAvatar
                  name={me.displayName}
                  accent={me.accent}
                  size={30}
                />
              </Link>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleSignOut}
                aria-label="Sign out"
              >
                <LogOut className="size-4" />
              </Button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition ${
                    isActive
                      ? "bg-white/[0.08] text-foreground"
                      : "text-muted-foreground"
                  }`
                }
              >
                <item.icon className="size-3.5" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <Outlet />

        <footer className="border-t border-border/60 px-6 py-8">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 font-mono text-[9px] tracking-[0.12em] text-muted-foreground/60 uppercase sm:flex-row">
            <span>
              signed in as {user?.name ?? me.displayName} · @{me.handle}
            </span>
            <span>myspace — best viewed at 1024 × 768</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
