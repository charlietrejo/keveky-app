export type Locale = "es" | "en";
export type ThemePreference = "system" | "light" | "dark";
export type MovieStatus = "pending" | "watched";

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  language: Locale;
  theme: ThemePreference;
  createdAt: string;
}

export interface Movie {
  id: string;
  userId: string;
  externalId: number;
  title: string;
  year: number | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  overview: string;
  genres: string[];
  runtime: number | null;
  cast?: string[];
  /** TMDB community score, 0–10 with one decimal; null when there are no votes. */
  voteAverage: number | null;
  status: MovieStatus;
  recommendedBy: string | null;
  addedAt: string;
  watchedAt: string | null;
  rating: number | null;
  notes: string | null;
}

/** Snapshot of the data we persist when a movie is added (RI-02). */
export interface MovieCandidate {
  externalId: number;
  title: string;
  year: number | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  overview: string;
  genres: string[];
  runtime: number | null;
  cast?: string[];
  voteAverage: number | null;
}

export interface SearchResult {
  externalId: number;
  title: string;
  year: number | null;
  posterUrl: string | null;
  voteAverage: number | null;
}

export type SortKey = "added" | "title" | "year" | "rating";

export interface MovieFilters {
  status?: MovieStatus;
  genre?: string | null;
  query?: string;
}
