import { api } from "@/convex/_generated/api";
import { useMutation } from "convex/react";
import { useCallback, useRef, useState } from "react";
import { createProfileWithRetry } from "./profileSetup";

/**
 * Creates the member's profile row, retrying briefly while a fresh sign-in
 * token is still on its way to the Convex client (see profileSetup.ts).
 */
export function useProfileSetup() {
  const ensure = useMutation(api.profiles.ensure);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [staleSession, setStaleSession] = useState(false);
  const inFlight = useRef(false);

  const createProfile = useCallback(
    async (args: { username?: string; displayName?: string } = {}) => {
      // two callers (sign-up page and the page guard) must never both write
      if (inFlight.current) return undefined;
      inFlight.current = true;
      setBusy(true);
      setError(null);
      setStaleSession(false);

      try {
        const result = await createProfileWithRetry(ensure, args);
        if (result.ok) return result.profileId;
        setError(result.message);
        setStaleSession(result.staleSession);
        return undefined;
      } finally {
        inFlight.current = false;
        setBusy(false);
      }
    },
    [ensure],
  );

  return { createProfile, busy, error, staleSession, setError };
}
