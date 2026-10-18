/**
 * One backend for every FreeRetroSpace frontend.
 *
 * The published site (.app) and the live preview (.dev) are two frontends, not
 * two networks: both talk to the same Convex deployment, so accounts, profiles,
 * friends, messages and uploaded media (storage URLs are absolute and point at
 * this deployment) are shared.
 *
 * Convex gives each Freebuff environment its own deployment, and those cannot
 * share a database. To avoid forking, the URL below is the authoritative
 * production deployment and is used regardless of which host served the page.
 *
 * A throwaway environment that must not touch real data can opt out by setting
 * both `VITE_CONVEX_ISOLATED_BACKEND=1` and its own `VITE_CONVEX_URL`.
 */
export const SHARED_CONVEX_URL = "https://formal-stork-307.convex.cloud";

type Env = Record<string, string | undefined>;

/** Pure resolver, exported so the rule is testable without a browser. */
export function resolveConvexUrl(env: Env): string {
  const configured = (env.VITE_CONVEX_URL ?? "").trim();
  const isolated = env.VITE_CONVEX_ISOLATED_BACKEND === "1";
  if (isolated) return configured || SHARED_CONVEX_URL;
  return SHARED_CONVEX_URL;
}

export const CONVEX_URL = resolveConvexUrl(
  (import.meta.env ?? {}) as unknown as Env,
);
