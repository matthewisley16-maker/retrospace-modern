import {
  DARK_THEME_ID,
  DEFAULT_SITE_THEME,
  SITE_VAR_KEYS,
  getSiteTheme,
  isSiteThemeId,
} from "@/lib/siteThemes";
import { useSyncExternalStore } from "react";

/**
 * Global site appearance (the shell: nav, boxes, forms, buttons, dialogs).
 *
 * Deliberately separate from profile customization: a theme only ever writes
 * `--site-*` variables and the `dark` class onto <html>. Profile pages paint
 * their own `.ms-*` styles from the member's saved settings and never read
 * those variables, so switching the website theme cannot change a profile.
 *
 * The chosen id is remembered per browser (guests keep their choice too) and
 * the expanded variables are cached so the inline script in index.html can
 * paint the very first frame in the right colours.
 */
export const SITE_THEME_KEY = "freeretro:site-theme";
export const SITE_VARS_KEY = "freeretro:site-theme-vars";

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

export function readStoredSiteTheme(): string {
  if (typeof window === "undefined") return DEFAULT_SITE_THEME;
  try {
    const stored = window.localStorage.getItem(SITE_THEME_KEY);
    if (isSiteThemeId(stored)) return stored;
  } catch {
    // private mode / storage disabled: fall back to the default
  }
  // nothing chosen yet: start dark for people whose computer is dark
  return systemPrefersDark() ? "dark" : DEFAULT_SITE_THEME;
}

function cacheVars(themeId: string, dark: boolean, vars: Record<string, string>) {
  try {
    window.localStorage.setItem(
      SITE_VARS_KEY,
      JSON.stringify({ id: themeId, dark, vars }),
    );
  } catch {
    // the theme still applies for this session, it just cannot be pre-painted
  }
}

export function applySiteTheme(themeId: string | null | undefined) {
  if (typeof document === "undefined") return;
  const theme = getSiteTheme(themeId);
  const root = document.documentElement;
  for (const key of SITE_VAR_KEYS) {
    const value = theme.vars[key];
    if (value === undefined) continue;
    root.style.setProperty(key, value);
  }
  const dark = theme.mode === "dark";
  // the legacy Retro Dark theme keeps its original hand-tuned `.dark` rules;
  // every other theme (including the new dark ones) is painted by tokens alone,
  // so those rules can never fight a different palette
  const legacyDarkClass = theme.id === DARK_THEME_ID;
  root.dataset.siteTheme = theme.id;
  root.classList.toggle("dark", legacyDarkClass);
  root.style.colorScheme = dark ? "dark" : "light";
  // keep the browser/OS chrome (mobile status bar, PWA title bar) in step
  const meta = document.querySelector('meta[name="theme-color"]');
  const pageColor = theme.vars["--site-page-bg"];
  if (meta && pageColor.startsWith("#")) meta.setAttribute("content", pageColor);
  cacheVars(theme.id, legacyDarkClass, theme.vars);
}

let current = readStoredSiteTheme();
const listeners = new Set<() => void>();
let storageBound = false;

function bindStorage() {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (event) => {
    if (event.key !== SITE_THEME_KEY) return;
    const next = readStoredSiteTheme();
    if (next === current) return;
    current = next;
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

/** Set from anywhere (gallery, settings, account sync) and every view updates. */
export function setSiteTheme(themeId: string) {
  if (!isSiteThemeId(themeId)) return;
  const changed = themeId !== current;
  current = themeId;
  applySiteTheme(themeId);
  try {
    window.localStorage.setItem(SITE_THEME_KEY, themeId);
  } catch {
    // still applied for this session even if it cannot be remembered
  }
  if (changed) {
    for (const listener of listeners) listener();
  }
}

/** Read + change the site theme; stays in step across tabs. */
export function useSiteTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    () => current,
    () => DEFAULT_SITE_THEME,
  );
  return { theme, setTheme: setSiteTheme };
}

/** Applied once at boot, before React renders, in case the inline script was skipped. */
export function initSiteTheme() {
  applySiteTheme(current);
}
