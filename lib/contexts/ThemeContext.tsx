"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export type AppThemeMode = "light" | "dark" | "auto";

interface ThemeContextProps {
  mode: AppThemeMode;
  setMode: (mode: AppThemeMode) => void;
  // Browsers have no standardized ambient-light-sensor API in general
  // availability -- matches quickdine's own desktop/web behavior, where Auto
  // is permanently unsupported and silently behaves as light mode.
  sensorAvailable: false;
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
    const effectiveDark = mode === "dark";
    document.documentElement.classList.toggle("dark", effectiveDark);
  }, [mode]);

  const setMode = (next: AppThemeMode) => {
    setModeState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <ThemeContext.Provider value={{ mode, setMode, sensorAvailable: false }}>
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
