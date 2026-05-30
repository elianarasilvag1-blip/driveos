import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import type { Theme } from "./theme";
import {
  applyThemeToDocument,
  getPreferredTheme,
  isPublicDarkOnlyRoute,
  readStoredTheme,
  writeStoredTheme,
} from "./theme";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  /** Na rota de login/cadastro o documento fica sempre escuro. */
  isLoginArea: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginArea = isPublicDarkOnlyRoute(pathname);

  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    if (isLoginArea) {
      applyThemeToDocument("dark", false);
      return;
    }

    const stored = readStoredTheme() ?? getPreferredTheme();
    setThemeState(stored);
    applyThemeToDocument(stored, false);
  }, [isLoginArea, pathname]);

  const setTheme = useCallback(
    (next: Theme) => {
      if (isLoginArea) return;
      setThemeState(next);
      writeStoredTheme(next);
      applyThemeToDocument(next, true);
    },
    [isLoginArea],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme, isLoginArea }),
    [theme, setTheme, toggleTheme, isLoginArea],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
