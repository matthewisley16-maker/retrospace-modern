/**
 * The text a member can click directly in the layout editor preview.
 *
 * Two kinds:
 *  - "profile" text is stored on the profile row and saved with profiles.update.
 *  - "layout" text lives in themeSettings and is saved with profiles.saveTheme.
 *
 * Limits mirror the server rules so the editor never offers to save something
 * the backend will trim or reject.
 */
export const PROFILE_TEXT_FIELDS = {
  displayName: { label: "Display name", max: 40, multiline: false },
  headline: { label: "Headline", max: 120, multiline: false },
  bio: { label: "About me", max: 2000, multiline: true },
  whoIdLikeToMeet: { label: "Who I'd like to meet", max: 1000, multiline: true },
  interests: { label: "General interests", max: 1000, multiline: true },
  favoriteMusic: { label: "Music", max: 1000, multiline: true },
  favoriteMovies: { label: "Movies", max: 1000, multiline: true },
  favoriteTv: { label: "Television", max: 1000, multiline: true },
  favoriteBooks: { label: "Books", max: 1000, multiline: true },
  heroes: { label: "Heroes", max: 1000, multiline: true },
} as const;

export type ProfileTextField = keyof typeof PROFILE_TEXT_FIELDS;

/** Only the edited field is sent to profiles.update, so other text is untouched. */
export type ProfilePatch = Partial<Record<ProfileTextField, string>>;

export const LAYOUT_TEXT_FIELDS = {
  "banner.title": { label: "Banner words", max: 80, multiline: false },
  customHtml: { label: "Custom box (HTML)", max: 12000, multiline: true },
} as const;

export type LayoutTextField = keyof typeof LAYOUT_TEXT_FIELDS;

export type TextTarget =
  | { kind: "profile"; field: ProfileTextField }
  | { kind: "layout"; field: LayoutTextField };

export function textMeta(target: TextTarget) {
  return target.kind === "profile"
    ? PROFILE_TEXT_FIELDS[target.field]
    : LAYOUT_TEXT_FIELDS[target.field];
}

export function textLabel(target: TextTarget): string {
  return textMeta(target).label;
}

export function sameTextTarget(
  a: TextTarget | null | undefined,
  b: TextTarget | null | undefined,
): boolean {
  if (!a || !b || a.kind !== b.kind) return false;
  return a.field === b.field;
}

/** Which panel holds the extra styling (font, colour, size) for a text element. */
export function textPanel(target: TextTarget): "text" | "banner" | "html" {
  if (target.kind === "layout") {
    return target.field === "banner.title" ? "banner" : "html";
  }
  return "text";
}
