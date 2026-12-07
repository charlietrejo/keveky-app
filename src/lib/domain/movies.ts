import type {
  Locale,
  Movie,
  MovieCandidate,
  MovieFilters,
  MovieStatus,
  SortKey,
} from "@/lib/types";

export function normalizeTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** RF-03: a movie is a duplicate by external id, or by title + year as fallback. */
export function isDuplicate(list: Movie[], candidate: MovieCandidate): boolean {
  return list.some(
    (movie) =>
      movie.externalId === candidate.externalId ||
      (normalizeTitle(movie.title) === normalizeTitle(candidate.title) &&
        movie.year === candidate.year),
  );
}

/** Keeps TMDB scores in the 0–10 range with one decimal; anything else is null. */
export function normalizeVoteAverage(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value <= 0 || value > 10) return null;
  return Math.round(value * 10) / 10;
}

export interface AddMovieOptions {
  userId: string;
  recommendedBy?: string | null;
  now?: Date;
  id?: string;
}

export type AddMovieResult =
  | { ok: true; movies: Movie[]; movie: Movie }
  | { ok: false; reason: "duplicate"; movies: Movie[] };

export function addMovie(
  list: Movie[],
  candidate: MovieCandidate,
  options: AddMovieOptions,
): AddMovieResult {
  if (isDuplicate(list, candidate)) {
    return { ok: false, reason: "duplicate", movies: list };
  }

  const now = options.now ?? new Date();
  const movie: Movie = {
    id: options.id ?? crypto.randomUUID(),
    userId: options.userId,
    externalId: candidate.externalId,
    title: candidate.title,
    year: candidate.year,
    posterUrl: candidate.posterUrl,
    backdropUrl: candidate.backdropUrl,
    overview: candidate.overview,
    genres: candidate.genres,
    runtime: candidate.runtime,
    cast: candidate.cast ?? [],
    voteAverage: normalizeVoteAverage(candidate.voteAverage),
    status: "pending",
    recommendedBy: options.recommendedBy?.trim() || null,
    addedAt: now.toISOString(),
    watchedAt: null,
    rating: null,
    notes: null,
  };

  return { ok: true, movies: [movie, ...list], movie };
}

export function removeMovie(list: Movie[], id: string): Movie[] {
  return list.filter((movie) => movie.id !== id);
}

export function updateMovie(
  list: Movie[],
  id: string,
  patch: Partial<Omit<Movie, "id" | "userId" | "externalId">>,
): Movie[] {
  return list.map((movie) => (movie.id === id ? { ...movie, ...patch } : movie));
}

/** RF-08: marking as watched always stores the viewing date. */
export function markWatched(
  list: Movie[],
  id: string,
  watchedAt: Date = new Date(),
): Movie[] {
  return updateMovie(list, id, {
    status: "watched",
    watchedAt: watchedAt.toISOString(),
  });
}

/** RF-09: reverting keeps the rating and notes, but clears the viewing date. */
export function markPending(list: Movie[], id: string): Movie[] {
  return updateMovie(list, id, { status: "pending", watchedAt: null });
}

/** RF-11: ratings are whole stars from 1 to 5; null removes the rating. */
export function setRating(list: Movie[], id: string, rating: number | null): Movie[] {
  if (rating === null) {
    return updateMovie(list, id, { rating: null });
  }
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  return updateMovie(list, id, { rating: clamped });
}

export function setNotes(list: Movie[], id: string, notes: string): Movie[] {
  const trimmed = notes.trim();
  return updateMovie(list, id, { notes: trimmed || null });
}

export function setRecommendedBy(
  list: Movie[],
  id: string,
  recommendedBy: string,
): Movie[] {
  const trimmed = recommendedBy.trim();
  return updateMovie(list, id, { recommendedBy: trimmed || null });
}

export function filterMovies(list: Movie[], filters: MovieFilters): Movie[] {
  const query = filters.query ? normalizeTitle(filters.query) : "";
  return list.filter((movie) => {
    if (filters.status && movie.status !== filters.status) return false;
    if (filters.genre && !movie.genres.includes(filters.genre)) return false;
    if (query && !normalizeTitle(movie.title).includes(query)) return false;
    return true;
  });
}

export function sortMovies(list: Movie[], key: SortKey, locale: Locale): Movie[] {
  const sorted = [...list];
  const collator = new Intl.Collator(locale === "es" ? "es" : "en", {
    sensitivity: "base",
  });

  switch (key) {
    case "title":
      return sorted.sort((a, b) => collator.compare(a.title, b.title));
    case "year":
      return sorted.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    case "rating":
      return sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    case "added":
    default:
      return sorted.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  }
}

export function genresOf(list: Movie[]): string[] {
  return [...new Set(list.flatMap((movie) => movie.genres))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );
}

export function countByStatus(list: Movie[]): Record<MovieStatus, number> {
  return list.reduce<Record<MovieStatus, number>>(
    (counts, movie) => {
      counts[movie.status] += 1;
      return counts;
    },
    { pending: 0, watched: 0 },
  );
}

/**
 * RF-13/15: picks only pending movies and avoids repeating the one just shown
 * unless it is the only option. `random` is injectable so the behaviour is
 * deterministic under test.
 */
export function pickRandomPending(
  list: Movie[],
  excludeId: string | null = null,
  random: () => number = Math.random,
): Movie | null {
  const pending = list.filter((movie) => movie.status === "pending");
  if (pending.length === 0) return null;

  const pool =
    excludeId && pending.length > 1
      ? pending.filter((movie) => movie.id !== excludeId)
      : pending;

  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index] ?? null;
}

/** RNF-07: JSON export payload (import is validated separately). */
export function toExport(list: Movie[], exportedAt: Date = new Date()) {
  return {
    app: "Keveky App",
    version: 1,
    exportedAt: exportedAt.toISOString(),
    movies: list,
  };
}
