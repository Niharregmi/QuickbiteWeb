"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export type AppThemeMode = "light" | "dark" | "auto";

interface ThemeContextProps {
  mode: AppThemeMode;
  setMode: (mode: AppThemeMode) => void;
  // We use CSS prefers-color-scheme to detect the system's preferred theme mode.
  sensorAvailable: boolean;
}

const STORAGE_KEY = "app_theme_mode";

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<AppThemeMode>("auto");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as AppThemeMode | null;
    if (stored) setModeState(stored);
  }, []);

  useEffect(() => {
    const applyTheme = () => {
      let effectiveDark = false;
      if (mode === "dark") {
        effectiveDark = true;
      } else if (mode === "auto") {
        effectiveDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      }
      document.documentElement.classList.toggle("dark", effectiveDark);
    };

    applyTheme();

    if (mode === "auto") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [mode]);

  const setMode = (next: AppThemeMode) => {
    setModeState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <ThemeContext.Provider value={{ mode, setMode, sensorAvailable: true }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useAppTheme must be used within a ThemeProvider");
  }
  return context;
}
