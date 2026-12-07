"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ThemePreference } from "@/lib/types";

export const THEME_STORAGE_KEY = "keveky.theme";
type ResolvedTheme = "light" | "dark";

interface ThemeValue {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setTheme: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === "system") return systemPrefersDark ? "dark" : "light";
  return preference;
}

function applyTheme(resolved: ResolvedTheme) {
  document.documentElement.dataset.theme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", resolved === "dark" ? "#14181c" : "#f7f5f0");
  }
}

function readStoredTheme(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "light" || stored === "dark" || stored === "system"
    ? stored
    : "system";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [resolved, setResolved] = useState<ResolvedTheme>("dark");

  const applyPreference = useCallback((next: ThemePreference) => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = resolveTheme(next, prefersDark);
    setPreference(next);
    setResolved(theme);
    applyTheme(theme);
  }, []);

  useEffect(() => {
    const stored = readStoredTheme();
    // The inline script in layout.tsx already painted the stored theme; this
    // effect only syncs React state with that external source after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    applyPreference(stored);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (readStoredTheme() === "system") applyPreference("system");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [applyPreference]);

  const setTheme = useCallback(
    (next: ThemePreference) => {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      applyPreference(next);
    },
    [applyPreference],
  );

  const value = useMemo(
    () => ({ preference, resolved, setTheme }),
    [preference, resolved, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
