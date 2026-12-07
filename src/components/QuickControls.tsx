"use client";

import { Moon, Sun, SunMoon } from "lucide-react";
import { useI18n } from "@/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";
import type { ThemePreference } from "@/lib/types";

const NEXT_THEME: Record<ThemePreference, ThemePreference> = {
  system: "light",
  light: "dark",
  dark: "system",
};

export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      className="segmented"
      role="group"
      aria-label={t("profile.language")}
    >
      {(["es", "en"] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => setLocale(value)}
          aria-pressed={locale === value}
          className="segmented-btn"
        >
          {value}
        </button>
      ))}
    </div>
  );
}

export function ThemeToggle() {
  const { preference, setTheme } = useTheme();
  const { t } = useI18n();
  const Icon =
    preference === "light" ? Sun : preference === "dark" ? Moon : SunMoon;
  const label =
    preference === "light"
      ? t("profile.themeLight")
      : preference === "dark"
        ? t("profile.themeDark")
        : t("profile.themeSystem");

  return (
    <button
      type="button"
      className="icon-btn icon-btn-sm border border-divider"
      onClick={() => setTheme(NEXT_THEME[preference])}
      aria-label={label}
      title={label}
    >
      <Icon size={16} aria-hidden />
    </button>
  );
}

export function QuickControls() {
  return (
    <div className="flex items-center gap-2">
      <LanguageToggle />
      <ThemeToggle />
    </div>
  );
}
