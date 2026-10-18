import { cleanError } from "./cleanError";

/** What `profiles.ensure` reports back. */
export type EnsureOutcome =
  | { ok: true; profileId: string }
  | { ok: false; reason: "signed-out" | "guest"; message?: string };

/** Backoff between attempts: the token usually lands within one tick. */
export const RETRY_DELAYS = [0, 200, 500, 1000, 1800];

export const STALE_SESSION_MESSAGE =
  "You are signed in, but the server did not accept this session, so your profile could not be created. Sign out and log in again.";

export type ProfileSetupResult =
  | { ok: true; profileId: string }
  | { ok: false; message: string; staleSession: boolean };

export function sleep(ms: number): Promise<void> {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/**
 * Creates the member's profile row, retrying while the request is still
 * unauthenticated.
 *
 * `signIn()` resolves once the tokens are stored, but ConvexAuthProvider hands
 * them to the Convex client on its next render, so a mutation fired straight
 * after sign-in can still go out without an identity and be answered
 * "signed-out". Those answers are retried briefly instead of being shown to
 * the member. A real failure (a guest account, a taken username, a blocked
 * account) is returned on the first attempt.
 */
export async function createProfileWithRetry(
  ensure: (args: {
    username?: string;
    displayName?: string;
  }) => Promise<EnsureOutcome>,
  args: { username?: string; displayName?: string } = {},
  wait: (ms: number) => Promise<void> = sleep,
): Promise<ProfileSetupResult> {
  for (const delay of RETRY_DELAYS) {
    if (delay > 0) await wait(delay);

    let outcome: EnsureOutcome;
    try {
      outcome = await ensure(args);
    } catch (thrown) {
      // a real server error (validation, database) is not worth retrying
      return { ok: false, message: cleanError(thrown), staleSession: false };
    }

    if (outcome.ok) return { ok: true, profileId: outcome.profileId };
    if (outcome.reason === "signed-out") continue;

    return {
      ok: false,
      message: outcome.message ?? "We could not set up your profile.",
      staleSession: false,
    };
  }
  return { ok: false, message: STALE_SESSION_MESSAGE, staleSession: true };
}
