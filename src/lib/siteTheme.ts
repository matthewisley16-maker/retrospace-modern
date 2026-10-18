import { useSyncExternalStore } from "react";

/**
 * Global site appearance (the shell: nav, boxes, forms, buttons, dialogs).
 *
 * Deliberately separate from profile customization: the profile page paints its
 * own `.ms-profile` styles, which the dark rules never target, so a member's
 * banners, colours and decorations stay exactly as they designed them.
 *
 * The choice is stored per browser (so signed-out visitors keep it too) and is
 * applied to <html> before React renders — see the inline script in index.html,
 * which avoids a flash of the wrong theme.
 */
export type SiteTheme = "light" | "dark";

export const SITE_THEME_KEY = "freeretro:site-theme";

/** What the visitor's operating system asked for, when we can tell. */
function systemPrefersDark(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

export function readStoredSiteTheme(): SiteTheme {
  if (typeof window === "undefined") return "light";
  try {
    const stored = window.localStorage.getItem(SITE_THEME_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // private mode / storage disabled: fall back to the default
  }
  // nothing chosen yet: start dark for people whose computer is dark, so the
  // site matches the browser instead of glaring white at them
  return systemPrefersDark() ? "dark" : "light";
}

export function applySiteTheme(theme: SiteTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.siteTheme = theme;
  root.style.colorScheme = theme;
}

let current: SiteTheme = readStoredSiteTheme();
const listeners = new Set<() => void>();
let storageBound = false;

function bindStorage() {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (event) => {
    if (event.key !== SITE_THEME_KEY) return;
    current = readStoredSiteTheme();
    applySiteTheme(current);
    for (const listener of listeners) listener();
  });
}

function subscribe(listener: () => void) {
  bindStorage();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Set from anywhere (settings page, shortcut) and every mounted view updates. */
export function setSiteTheme(theme: SiteTheme) {
  current = theme;
  applySiteTheme(theme);
  try {
    window.localStorage.setItem(SITE_THEME_KEY, theme);
  } catch {
    // still applied for this session even if it cannot be remembered
  }
  for (const listener of listeners) listener();
}

/** Read + change the site theme; stays in step across tabs. */
export function useSiteTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    () => current,
    () => "light" as SiteTheme,
  );
  return { theme, setTheme: setSiteTheme };
}

/** Applied once at boot, in case the inline script was skipped. */
export function initSiteTheme() {
  applySiteTheme(current);
}
