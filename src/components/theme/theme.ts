export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "driveos-theme";

/** Rotas públicas de autenticação — sempre tema escuro (não seguem preferência light). */
const PUBLIC_DARK_ONLY_PATHS = ["/", "/signup"] as const;

export function isPublicDarkOnlyRoute(pathname: string): boolean {
  return (PUBLIC_DARK_ONLY_PATHS as readonly string[]).includes(pathname);
}

export function getPreferredTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
}

export function readStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (raw === "light" || raw === "dark") return raw;
  return null;
}

export function writeStoredTheme(theme: Theme) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}

export function applyThemeToDocument(theme: Theme, withTransition = true) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (withTransition) {
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 320);
  }

  if (theme === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
}

