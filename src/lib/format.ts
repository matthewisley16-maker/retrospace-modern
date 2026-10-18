export function timeAgo(timestamp: number | null | undefined) {
  if (!timestamp) return "never";
  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "a moment ago";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(timestamp);
}

export function formatDate(timestamp: number | null | undefined) {
  if (!timestamp) return "—";
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

export function formatMonthYear(timestamp: number | null | undefined) {
  if (!timestamp) return "—";
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(timestamp: number | null | undefined) {
  if (!timestamp) return "—";
  return new Date(timestamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2);
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function plural(count: number, singular: string, pluralForm?: string) {
  return `${count} ${count === 1 ? singular : (pluralForm ?? `${singular}s`)}`;
}

export function sceneLabel(scene: string) {
  const labels: Record<string, string> = {
    emo: "emo",
    scene: "scene",
    goth: "goth",
    punk: "punk",
    popPunk: "pop punk",
    metal: "metal",
    indie: "indie",
    cyber: "cyber",
  };
  return labels[scene] ?? scene;
}

export const SCENE_CHOICES = [
  "emo",
  "scene",
  "goth",
  "punk",
  "popPunk",
  "metal",
  "indie",
  "cyber",
] as const;

export const MOOD_EMOTICONS = [
  ":)",
  ":D",
  ":(",
  ";_;",
  ":]",
  ":|",
  "8)",
  ">:(",
  "=)",
  "[:",
  "♥",
  "★",
] as const;
