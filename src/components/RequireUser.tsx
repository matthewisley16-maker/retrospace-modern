import { useSession } from "@/lib/session";
import { useProfileSetup } from "@/lib/useProfileSetup";
import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { Box, Btn, Loading, Notice } from "@/components/retro";

/**
 * Blocks a page behind sign-in (keeping the intended destination) and makes
 * sure every signed-in account has a profile row.
 */
export function RequireUser({
  children,
  title = "Members only",
  description = "You need to be signed in to see this page.",
}: {
  children: React.ReactNode;
  title?: string;
  description?: string;
}) {
  const { isLoading, isAuthenticated, profile, signOut } = useSession();
  const { createProfile, busy, error, staleSession } = useProfileSetup();
  const location = useLocation();
  const attempted = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || profile !== null || attempted.current) return;
    attempted.current = true;
    void createProfile();
  }, [isAuthenticated, profile, createProfile]);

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
    // A signed-in visitor who cannot get a profile (for example a session that
    // was signed out elsewhere) gets an explanation instead of a spinner.
    if (error) {
      return (
        <Box title={title}>
          <div style={{ padding: 4 }}>
            <p style={{ marginTop: 0 }}>{error}</p>
            <p>
              {staleSession ? (
                <Btn
                  variant="primary"
                  disabled={busy}
                  onClick={() => {
                    void signOut().then(() => {
                      attempted.current = false;
                    });
                  }}
                >
                  Sign out and log in again
                </Btn>
              ) : (
                <Btn
                  variant="primary"
                  disabled={busy}
                  onClick={() => {
                    attempted.current = true;
                    void createProfile();
                  }}
                >
                  {busy ? "Trying again…" : "Try again"}
                </Btn>
              )}{" "}
              <Link to="/signup" className="retro-btn">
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
