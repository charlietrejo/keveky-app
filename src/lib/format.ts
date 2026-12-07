import type { Locale } from "@/lib/types";

export function formatDate(iso: string | null | undefined, locale: Locale): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** TMDB scores are always shown with one decimal, locale-aware. */
export function formatScore(score: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "es" ? "es-MX" : "en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(score);
}

export function formatRuntime(
  minutes: number | null,
  locale: Locale,
): string {
  if (!minutes) return "—";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (locale === "es") {
    if (hours === 0) return `${rest} min`;
    return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
  }
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}
