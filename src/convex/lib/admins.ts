/**
 * The people who run RetroSpace.
 *
 * This list lives on the server on purpose: the Admin tab, the panel's queries
 * and its mutations all ask the same helper, so nothing the browser sends can
 * grant admin rights. Add or remove an address here and redeploy.
 */
export const ADMIN_EMAILS: readonly string[] = [
  "matthewisley16@gmail.com",
  "matthew@icscomp.com",
  "matthewisley23@gmail.com",
];

/** Case-insensitive, whitespace-tolerant: emails are typed by hand. */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (typeof email !== "string") return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}
