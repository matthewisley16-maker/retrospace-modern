/**
 * The scene tags a member can put on their profile.
 *
 * One list, used by the database validator, the profile mutation and every
 * picker (sign-up, account settings, browse filter), so the options can never
 * drift apart or reject a choice the UI offers.
 */
export const SCENE_KEYS = [
  "emo",
  "scene",
  "goth",
  "punk",
  "popPunk",
  "metal",
  "indie",
  "cyber",
  "grunge",
  "prep",
  "skater",
  "raver",
  "kawaii",
  "jrock",
  "hipHop",
  "country",
  "alt",
  "preppy",
  "y2k",
  "egirl",
  "mallgoth",
  "cottagecore",
  "darkAcademia",
  "softgrunge",
] as const;

export type SceneKey = (typeof SCENE_KEYS)[number];

/** What the pickers print for each scene. */
export const SCENE_LABELS: Record<SceneKey, string> = {
  emo: "emo",
  scene: "scene",
  goth: "goth",
  punk: "punk",
  popPunk: "pop punk",
  metal: "metal",
  indie: "indie",
  cyber: "cyber",
  grunge: "grunge",
  prep: "prep",
  skater: "skater",
  raver: "raver",
  kawaii: "kawaii",
  jrock: "j-rock",
  hipHop: "hip hop",
  country: "country",
  alt: "alt",
  preppy: "preppy",
  y2k: "y2k",
  egirl: "e-girl",
  mallgoth: "mall goth",
  cottagecore: "cottagecore",
  darkAcademia: "dark academia",
  softgrunge: "soft grunge",
};
