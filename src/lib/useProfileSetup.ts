import { api } from "@/convex/_generated/api";
import { useMutation } from "convex/react";
import { useCallback, useRef, useState } from "react";
import { cleanError } from "./useSubmit";

/**
 * Answers from `profiles.ensure` that only mean "the sign-in token has not
 * reached this request yet", not "you are not signed in".
 */
const NOT_AUTHENTICATED_YET = /sign in first/i;

/** Backoff between attempts: the token usually lands within one tick. */
const RETRY_DELAYS = [0, 200, 500, 1000, 1800];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Creates the member's profile row.
 *
 * `signIn()` resolves once the tokens are stored, but ConvexAuthProvider hands
 * them to the Convex client on the next render, so a mutation fired straight
 * after sign-in can still go out unauthenticated and come back with
 * "Sign in first to create your profile." Those responses are retried briefly
 * instead of being shown to the member.
 */
export function useProfileSetup() {
  const ensure = useMutation(api.profiles.ensure);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  const createProfile = useCallback(
    async (args: { username?: string; displayName?: string } = {}) => {
      // two callers (sign-up page and the page guard) must never both write
      if (inFlight.current) return undefined;
      inFlight.current = true;
      setBusy(true);
      setError(null);

      let lastMessage = "";
      try {
        for (const delay of RETRY_DELAYS) {
          if (delay > 0) await sleep(delay);
          try {
            return await ensure(args);
          } catch (thrown) {
            lastMessage = cleanError(thrown);
            if (!NOT_AUTHENTICATED_YET.test(lastMessage)) throw thrown;
          }
        }
        setError(
          "We could not confirm your sign-in just yet. Reload the page and your profile will finish setting up.",
        );
        return undefined;
      } catch (thrown) {
        setError(cleanError(thrown) || "We could not set up your profile.");
        return undefined;
      } finally {
        inFlight.current = false;
        setBusy(false);
      }
    },
    [ensure],
  );

  return { createProfile, busy, error, setError };
}
