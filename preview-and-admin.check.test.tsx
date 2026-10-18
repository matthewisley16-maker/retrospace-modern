/**
 * Verification for two fixes:
 *
 *  1. the community-layout previews (home page, gallery, creator, editor) used
 *     to render a profile without its structural CSS — a sandboxed iframe
 *     cannot see the app's stylesheet — so decorations and falling hearts were
 *     not absolutely positioned and the banner was neither clipped nor centred,
 *     which piled everything on top of the banner. The frame now gets the same
 *     `src/styles/profileFrame.css` the real pages load.
 *
 *  2. `admin:whoAmI` is asked for by the session hook on every page, so it must
 *     never throw — a stale or foreign session token used to take the whole app
 *     down with a server error.
 */
import { expect, test, mock } from "bun:test";
import fs from "node:fs/promises";

const { sampleProfileHtml } = await import("@/lib/sampleProfile");
const { buildThemeCss, defaultSettings } = await import("@/convex/lib/themeCore");

/* ============== 1. the preview frame renders the real profile ============== */

const STRUCTURE = [
  ".ms-banner {",
  ".ms-banner-title {",
  ".ms-deco {",
  ".ms-falling-hearts {",
  ".ms-box {",
  ".ms-box-header {",
  ".ms-comment {",
  ".ms-pic img {",
  ".ms-contact {",
];

/** The rule as its own selector line, not a descendant of an editor class. */
function standalone(rule: string) {
  const escaped = rule.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^\\s*${escaped}`, "m");
}

test("the preview frame is handed the profile's own stylesheet", async () => {
  const settings = defaultSettings();
  const html = sampleProfileHtml(settings, buildThemeCss(settings));
  const frameCss = await fs.readFile("src/styles/profileFrame.css", "utf8");

  // includes the Top 8 grid: its responsive tweak stays app-side, the grid itself
  // must still lay out inside a preview
  for (const rule of [...STRUCTURE, ".ms-top8 {"]) {
    expect(frameCss).toContain(rule);
    expect(html).toContain(rule);
  }

  // the rules that stop the piling up: the banner clips and centres its title,
  // and decorations / hearts are placed by percentage instead of flowing inline
  expect(frameCss).toContain("overflow: hidden");
  expect(frameCss).toContain("position: absolute");
  expect(frameCss).toContain("align-items: center");
  expect(html).toContain("@keyframes ms-fall");
  expect(html).toContain("@keyframes ms-float");

  // the profile root is a positioning context, exactly as ProfileBoard renders it
  expect(html).toContain(
    'class="ms-profile" data-ms-part="background" style="position:relative"',
  );
  // decorations are positioned by percentage against that context
  expect(html).toContain("left:");
  expect(html).toContain("top:");

  // a preview must never inherit the viewer's global website theme
  expect(html.includes("var(--site-")).toBe(false);
  // and the frame must not pull in the app's shared widgets either
  expect(html.includes(".retro-box")).toBe(false);
});

test("profile CSS has one home, so a preview cannot drift from the page", async () => {
  const appCss = await fs.readFile("src/index.css", "utf8");
  const frameCss = await fs.readFile("src/styles/profileFrame.css", "utf8");
  const main = await fs.readFile("src/main.tsx", "utf8");

  // the moved rules are gone from the app stylesheet…
  for (const rule of STRUCTURE) {
    expect(standalone(rule).test(appCss)).toBe(false);
  }
  // …and the app loads them from the same file the frame is given
  expect(main).toContain('"./styles/profileFrame.css"');
  expect(frameCss.includes("var(--site-")).toBe(false);

  // nothing left behind that only the real page would have
  for (const rule of ["@keyframes ms-float", "@keyframes ms-fall", "@keyframes ms-spin"]) {
    expect(appCss.includes(rule)).toBe(false);
    expect(frameCss).toContain(rule);
  }
  // the mobile Top 8 tweak stays app-side only; the frame is a fixed 1000px wide
  expect(appCss).toContain(".ms-top8 {");
  expect(frameCss).toContain(".ms-top8 {");
  // the editor's drag affordances stay app-side too: a preview is not editable
  expect(appCss).toContain(".editor-preview .ms-box-draggable .ms-box-header {");
  expect(frameCss.includes(".editor-preview")).toBe(false);
});

/* ==================== 2. the admin probe cannot throw ==================== */

let mode:
  | "guest"
  | "auth-throws"
  | "invalid-id"
  | "missing-row"
  | "member"
  | "admin" = "guest";

mock.module("@convex-dev/auth/server", () => ({
  getAuthUserId: async () => {
    if (mode === "guest") return null;
    if (mode === "auth-throws") throw new Error("Invalid auth token");
    return "jd7f2m9q1s4v0x8b3n6k5w2t1r0y9p4c";
  },
}));

type Verdict = { isAdmin: boolean; email: string | null };

const { whoAmI } = await import("@/convex/admin");
const { ADMIN_EMAILS } = await import("@/convex/lib/admins");

const probe = (
  whoAmI as unknown as {
    _handler: (ctx: unknown, args: unknown) => Promise<Verdict>;
  }
)._handler;

/** A context whose user lookup behaves the way the failing one did. */
function ctxWith(get: (id: string) => Promise<unknown>) {
  return { auth: {}, db: { get } };
}

test("a broken session is 'not an admin', never a server error", async () => {
  mode = "guest";
  expect(await probe(ctxWith(async () => null), {})).toEqual({
    isAdmin: false,
    email: null,
  });

  // the auth component rejects the token
  mode = "auth-throws";
  expect(await probe(ctxWith(async () => null), {})).toEqual({
    isAdmin: false,
    email: null,
  });

  // a subject that is not a real user id: `db.get` refuses it, as Convex does
  mode = "invalid-id";
  expect(
    await probe(
      ctxWith(async (id) => {
        throw new Error(`Invalid ID "${id}"`);
      }),
      {},
    ),
  ).toEqual({ isAdmin: false, email: null });

  // the token is fine but the user row is gone
  mode = "missing-row";
  expect(await probe(ctxWith(async () => null), {})).toEqual({
    isAdmin: false,
    email: null,
  });
});

test("a real member is not an admin, and a real admin still is", async () => {
  mode = "member";
  expect(
    await probe(ctxWith(async () => ({ _id: "u1", email: "someone@example.com" })), {}),
  ).toEqual({ isAdmin: false, email: null });

  mode = "admin";
  const email = ADMIN_EMAILS[0];
  expect(await probe(ctxWith(async () => ({ _id: "u2", email })), {})).toEqual({
    isAdmin: true,
    email,
  });
  // hand-typed addresses keep working: case and padding do not matter
  expect(
    await probe(ctxWith(async () => ({ _id: "u3", email: ` ${email.toUpperCase()} ` })), {}),
  ).toEqual({ isAdmin: true, email: ` ${email.toUpperCase()} ` });
});

test("the session hook only asks once there is a session", async () => {
  const session = await fs.readFile("src/lib/session.ts", "utf8");
  expect(session).toContain('useQuery(api.admin.whoAmI, isAuthenticated ? {} : "skip")');
});
