import { SECTION_KEYS, type SectionKey } from "@/convex/lib/themeCore";

export type DropPlace = "before" | "after";

/**
 * The saved section order, made safe: unknown keys dropped, duplicates removed
 * and any section added since the layout was saved appended rather than lost.
 */
export function normalizeSectionOrder(order: readonly string[]): SectionKey[] {
  const result: SectionKey[] = [];
  for (const key of order) {
    if ((SECTION_KEYS as readonly string[]).includes(key) && !result.includes(key as SectionKey)) {
      result.push(key as SectionKey);
    }
  }
  for (const key of SECTION_KEYS) if (!result.includes(key)) result.push(key);
  return result;
}

/**
 * Moves one section to a new slot. Only the order changes — everything else in
 * the layout and in the section's own settings stays untouched.
 */
export function moveSection(
  order: readonly string[],
  from: SectionKey,
  to: SectionKey,
  place: DropPlace,
): SectionKey[] {
  const next = normalizeSectionOrder(order);
  if (from === to) return next;
  const fromIndex = next.indexOf(from);
  if (fromIndex < 0) return next;
  next.splice(fromIndex, 1);
  // after removal the target sits at its own index, so "before" is a plain insert
  const toIndex = next.indexOf(to);
  if (toIndex < 0) return next;
  next.splice(place === "after" ? toIndex + 1 : toIndex, 0, from);
  return next;
}
