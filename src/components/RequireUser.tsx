import { api } from "@/convex/_generated/api";
import { useSession } from "@/lib/session";
import { useMutation } from "convex/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { Box, Loading, Notice } from "@/components/retro";

/**
 * Blocks a page behind sign-in (keeping the intended destination) and makes
 * sure every signed-in account has a profile row.
 */
export function RequireUser({
  children,
  title = "Members only",
  description = "You need to be signed in to see this page.",
}: {
  children: ReactNode;
  title?: string;
  description?: string;
}) {
  const { isLoading, isAuthenticated, profile } = useSession();
  const ensure = useMutation(api.profiles.ensure);
  const location = useLocation();
  const attempted = useRef(false);
  const [ensureError, setEnsureError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || profile !== null || attempted.current) return;
    attempted.current = true;
    setEnsureError(null);
    void ensure({}).catch((error: unknown) => {
      attempted.current = false;
      setEnsureError(
        error instanceof Error
          ? error.message
          : "We could not set up your profile.",
      );
    });
  }, [isAuthenticated, profile, ensure]);

  if (isLoading) return <Loading what="your account" />;

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return (
      <Box title={title}>
        <div style={{ padding: 4 }}>
          <p style={{ marginTop: 0 }}>{description}</p>
          <p>
            <Link
              to={`/login?returnTo=${encodeURIComponent(returnTo)}`}
              className="retro-btn retro-btn-primary"
            >
              Log In
            </Link>{" "}
            <Link to="/signup" className="retro-btn">
              Create a profile
            </Link>
          </p>
          <Notice kind="info">
            You will come straight back to this page once you are signed in.
          </Notice>
        </div>
      </Box>
    );
  }

  if (!profile) {
    // A signed-in visitor who cannot get a profile (for example a leftover
    // guest session) gets an explanation instead of an endless spinner.
    if (ensureError) {
      return (
        <Box title={title}>
          <div style={{ padding: 4 }}>
            <p style={{ marginTop: 0 }}>{ensureError}</p>
            <p>
              <Link to="/signup" className="retro-btn retro-btn-primary">
                Create a profile
              </Link>{" "}
              <Link to="/browse" className="retro-btn">
                Keep browsing
              </Link>
            </p>
            <Notice kind="info">
              Everything on the site can be read without an account — you only
              need one to post, comment, like or publish.
            </Notice>
          </div>
        </Box>
      );
    }
    return <Loading what="your profile" />;
  }

  return <>{children}</>;
}
