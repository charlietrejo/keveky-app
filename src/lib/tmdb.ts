import type { Locale, MovieCandidate, SearchResult } from "@/lib/types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

export const TMDB_LANGUAGE: Record<Locale, string> = {
  es: "es-MX",
  en: "en-US",
};

export class TmdbError extends Error {
  status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "TmdbError";
    this.status = status;
  }
}

interface TmdbSearchItem {
  id: number;
  title?: string;
  release_date?: string;
  poster_path?: string | null;
  vote_average?: number;
  vote_count?: number;
}

interface TmdbSearchResponse {
  results?: TmdbSearchItem[];
}

interface TmdbMovieResponse extends TmdbSearchItem {
  overview?: string;
  backdrop_path?: string | null;
  genres?: { id: number; name: string }[];
  runtime?: number | null;
  credits?: { cast?: { name: string }[] };
}

export function posterUrl(
  path: string | null | undefined,
  size: "w342" | "w500" | "original" = "w500",
): string | null {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

export function backdropUrl(
  path: string | null | undefined,
  size: "w780" | "w1280" | "original" = "w1280",
): string | null {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

export function yearOf(releaseDate: string | undefined): number | null {
  if (!releaseDate) return null;
  const year = Number.parseInt(releaseDate.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}

/**
 * TMDB returns 0 for titles without votes; treat those as "no score" so the UI
 * can hide the badge instead of showing a misleading zero.
 */
export function scoreOf(
  average: number | undefined,
  count: number | undefined,
): number | null {
  if (typeof average !== "number" || !Number.isFinite(average)) return null;
  if (average <= 0 || average > 10) return null;
  if (typeof count === "number" && count <= 0) return null;
  return Math.round(average * 10) / 10;
}

export function mapSearchItem(item: TmdbSearchItem): SearchResult {
  return {
    externalId: item.id,
    title: item.title?.trim() || "—",
    year: yearOf(item.release_date),
    posterUrl: posterUrl(item.poster_path, "w342"),
    voteAverage: scoreOf(item.vote_average, item.vote_count),
  };
}

export function mapMovie(item: TmdbMovieResponse): MovieCandidate {
  return {
    externalId: item.id,
    title: item.title?.trim() || "—",
    year: yearOf(item.release_date),
    posterUrl: posterUrl(item.poster_path),
    backdropUrl: backdropUrl(item.backdrop_path),
    overview: item.overview?.trim() || "",
    genres: (item.genres ?? []).map((genre) => genre.name),
    runtime: item.runtime && item.runtime > 0 ? item.runtime : null,
    cast: (item.credits?.cast ?? []).slice(0, 6).map((member) => member.name),
    voteAverage: scoreOf(item.vote_average, item.vote_count),
  };
}

function apiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new TmdbError("TMDB_API_KEY is not configured", 503);
  return key;
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string>,
): Promise<T> {
  const search = new URLSearchParams({ api_key: apiKey(), ...params });
  const response = await fetch(`${TMDB_BASE}${path}?${search.toString()}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new TmdbError(`TMDB responded ${response.status}`, 502);
  }
  return (await response.json()) as T;
}

export async function searchMovies(
  query: string,
  locale: Locale,
): Promise<SearchResult[]> {
  const data = await tmdbFetch<TmdbSearchResponse>("/search/movie", {
    query,
    language: TMDB_LANGUAGE[locale],
    include_adult: "false",
    page: "1",
  });

  return (data.results ?? [])
    .filter((item) => item.title)
    .slice(0, 20)
    .map(mapSearchItem);
}

export async function getMovie(
  id: number,
  locale: Locale,
): Promise<MovieCandidate> {
  const data = await tmdbFetch<TmdbMovieResponse>(`/movie/${id}`, {
    language: TMDB_LANGUAGE[locale],
    append_to_response: "credits",
  });
  return mapMovie(data);
}
