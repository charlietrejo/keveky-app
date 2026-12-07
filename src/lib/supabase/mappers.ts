import type { User } from "@supabase/supabase-js";
import { normalizeVoteAverage } from "@/lib/domain/movies";
import type {
  Movie,
  MovieStatus,
  UserProfile,
} from "@/lib/types";

export interface ProfileRow {
  id: string;
  username: string;
  avatar_url: string | null;
  language: string;
  theme: string;
  created_at: string;
}

export interface MovieRow {
  id: string;
  user_id: string;
  external_id: number;
  title: string;
  year: number | null;
  poster_url: string | null;
  backdrop_url: string | null;
  overview: string;
  genres: string[];
  runtime: number | null;
  cast_members: string[];
  vote_average: number | string | null;
  status: string;
  recommended_by: string | null;
  added_at: string;
  watched_at: string | null;
  rating: number | null;
  notes: string | null;
}

export function mapProfile(user: Pick<User, "id" | "email" | "created_at">, row: ProfileRow): UserProfile {
  return {
    id: user.id,
    username: row.username,
    email: user.email ?? "",
    avatarUrl: row.avatar_url,
    language: row.language === "en" ? "en" : "es",
    theme:
      row.theme === "light" || row.theme === "dark" ? row.theme : "system",
    createdAt: row.created_at || user.created_at,
  };
}

export function mapMovieRow(row: MovieRow): Movie {
  const status: MovieStatus = row.status === "watched" ? "watched" : "pending";
  return {
    id: row.id,
    userId: row.user_id,
    externalId: row.external_id,
    title: row.title,
    year: row.year,
    posterUrl: row.poster_url,
    backdropUrl: row.backdrop_url,
    overview: row.overview ?? "",
    genres: Array.isArray(row.genres) ? row.genres : [],
    runtime: row.runtime,
    cast: Array.isArray(row.cast_members) ? row.cast_members : [],
    voteAverage: normalizeVoteAverage(
      typeof row.vote_average === "string"
        ? Number.parseFloat(row.vote_average)
        : row.vote_average,
    ),
    status,
    recommendedBy: row.recommended_by,
    addedAt: row.added_at,
    watchedAt: status === "watched" ? row.watched_at : null,
    rating:
      typeof row.rating === "number" && row.rating >= 1 && row.rating <= 5
        ? Math.round(row.rating)
        : null,
    notes: row.notes,
  };
}

export function toMovieRow(userId: string, movie: Movie): MovieRow {
  return {
    id: movie.id,
    user_id: userId,
    external_id: movie.externalId,
    title: movie.title,
    year: movie.year,
    poster_url: movie.posterUrl,
    backdrop_url: movie.backdropUrl,
    overview: movie.overview,
    genres: movie.genres,
    runtime: movie.runtime,
    cast_members: movie.cast ?? [],
    vote_average: normalizeVoteAverage(movie.voteAverage),
    status: movie.status,
    recommended_by: movie.recommendedBy,
    added_at: movie.addedAt,
    watched_at: movie.watchedAt,
    rating: movie.rating,
    notes: movie.notes,
  };
}
