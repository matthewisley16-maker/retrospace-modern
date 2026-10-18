import { useSession } from "@/lib/session";
import { useSiteTheme } from "@/lib/siteTheme";
import { useEffect } from "react";

/**
 * Applies the signed-in account's saved global theme to the browser.
 *
 * One direction only: the gallery saves a choice to the account and applies it
 * locally; this component makes sure that after signing in (or switching
 * accounts) the browser shows the theme that belongs to that account.
 *
 * It only ever touches the `--site-*` variables on <html>. It cannot read or
 * write profile design settings, so it can never alter a profile.
 */
export function SiteThemeSync() {
  const { isAuthenticated, siteTheme } = useSession();
  const { theme, setTheme } = useSiteTheme();

  useEffect(() => {
    if (!isAuthenticated) return;
    if (!siteTheme) return;
    if (siteTheme === theme) return;
    setTheme(siteTheme);
  }, [isAuthenticated, siteTheme, theme, setTheme]);

  return null;
}
