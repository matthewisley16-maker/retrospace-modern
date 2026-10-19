/**
 * Matching rules for the mail recipient autocomplete.
 *
 * Kept apart from the Convex query so the ordering can be tested directly:
 * case is ignored, a leading `@` is fine, and partial matches are allowed.
 */

export function normalizeRecipientQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@+/, "");
}

export type MatchableFriend = { handle: string; displayName: string };

/**
 * Lower is better. `Infinity` means the friend does not match at all:
 * exact username, exact display name, username prefix, a word of the display
 * name starting with the text, username substring, then display-name substring.
 */
export function recipientMatchRank(
  friend: MatchableFriend,
  raw: string,
): number {
  const needle = normalizeRecipientQuery(raw);
  if (!needle) return 0;
  const handle = friend.handle.toLowerCase();
  const name = friend.displayName.toLowerCase();
  if (handle === needle) return 0;
  if (name === needle) return 1;
  if (handle.startsWith(needle)) return 2;
  const words = name.split(/[\s._-]+/).filter(Boolean);
  if (words.some((word) => word.startsWith(needle))) return 3;
  if (handle.includes(needle)) return 4;
  if (name.includes(needle)) return 5;
  return Number.POSITIVE_INFINITY;
}

/** Filters, orders and caps a friend list for the suggestion dropdown. */
export function rankRecipients<T extends MatchableFriend>(
  friends: readonly T[],
  raw: string,
  limit = 12,
): T[] {
  const needle = normalizeRecipientQuery(raw);
  const cap = Math.max(1, Math.min(Math.floor(limit), 25));
  return friends
    .map((friend) => ({ friend, rank: recipientMatchRank(friend, needle) }))
    .filter((entry) => Number.isFinite(entry.rank))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        a.friend.displayName.toLowerCase().localeCompare(
          b.friend.displayName.toLowerCase(),
        ) ||
        a.friend.handle.localeCompare(b.friend.handle),
    )
    .slice(0, cap)
    .map((entry) => entry.friend);
}
