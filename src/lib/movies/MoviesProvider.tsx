"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth/AuthProvider";
import {
  addMovie as addMovieToDomain,
  isDuplicate,
  markPending as markPendingInDomain,
  markWatched as markWatchedInDomain,
  normalizeVoteAverage,
  removeMovie as removeMovieFromDomain,
  setNotes as setNotesInDomain,
  setRating as setRatingInDomain,
  setRecommendedBy as setRecommendedByInDomain,
  toExport,
  updateMovie,
} from "@/lib/domain/movies";
import { downloadJson } from "@/lib/image";
import { localLoadMovies, localSaveMovies } from "@/lib/storage/local";
import { cloudEnabled } from "@/lib/supabase/client";
import { loadCloudMovies, saveCloudMovies } from "@/lib/supabase/movies";
import { useI18n } from "@/i18n";
import { useToast } from "@/lib/ui/ToastProvider";
import type {
  AddMovieResult,
} from "@/lib/domain/movies";
import type { Movie, MovieCandidate } from "@/lib/types";

interface MoviesValue {
  movies: Movie[];
  isLoading: boolean;
  add: (candidate: MovieCandidate, recommendedBy?: string) => AddMovieResult;
  remove: (id: string) => void;
  markWatched: (id: string) => void;
  markPending: (id: string) => void;
  rate: (id: string, rating: number | null) => void;
  setNotes: (id: string, notes: string) => void;
  setRecommendedBy: (id: string, value: string) => void;
  importMovies: (json: string) => number;
  exportMovies: () => void;
  isInList: (externalId: number) => boolean;
}

const MoviesContext = createContext<MoviesValue | null>(null);

const VALID_STATUS = new Set(["pending", "watched"]);

function normalizeImported(raw: unknown): Omit<Movie, "id" | "userId"> | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  if (typeof item.externalId !== "number" || typeof item.title !== "string") {
    return null;
  }
  const now = new Date().toISOString();
  const status = VALID_STATUS.has(String(item.status)) ? item.status : "pending";
  const rating =
    typeof item.rating === "number" && item.rating >= 1 && item.rating <= 5
      ? Math.round(item.rating)
      : null;

  return {
    externalId: item.externalId,
    title: item.title,
    year: typeof item.year === "number" ? item.year : null,
    posterUrl: typeof item.posterUrl === "string" ? item.posterUrl : null,
    backdropUrl: typeof item.backdropUrl === "string" ? item.backdropUrl : null,
    overview: typeof item.overview === "string" ? item.overview : "",
    genres: Array.isArray(item.genres)
      ? item.genres.filter((genre): genre is string => typeof genre === "string")
      : [],
    runtime: typeof item.runtime === "number" ? item.runtime : null,
    cast: Array.isArray(item.cast)
      ? item.cast.filter((name): name is string => typeof name === "string")
      : [],
    voteAverage: normalizeVoteAverage(item.voteAverage),
    status: status as Movie["status"],
    recommendedBy:
      typeof item.recommendedBy === "string" ? item.recommendedBy : null,
    addedAt: typeof item.addedAt === "string" ? item.addedAt : now,
    watchedAt:
      status === "watched" && typeof item.watchedAt === "string"
        ? item.watchedAt
        : null,
    rating,
    notes: typeof item.notes === "string" ? item.notes : null,
  };
}

export function MoviesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const userId = user?.id;
  const queryKey = useMemo(() => ["movies", userId], [userId]);

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!userId) return [];
      if (!cloudEnabled) return localLoadMovies(userId);
      try {
        const movies = await loadCloudMovies(userId);
        localSaveMovies(userId, movies);
        return movies;
      } catch {
        return localLoadMovies(userId);
      }
    },
    enabled: Boolean(userId),
    staleTime: Infinity,
  });

  const movies = useMemo(() => data ?? [], [data]);

  const commit = useCallback(
    (next: Movie[]) => {
      if (!userId) return;
      queryClient.setQueryData(queryKey, next);
      localSaveMovies(userId, next);
      if (cloudEnabled) {
        void saveCloudMovies(userId, next, movies).catch(() => {
          show(t("toast.syncError"), "error");
        });
      }
    },
    [queryClient, queryKey, userId, movies, show, t],
  );

  const add = useCallback(
    (candidate: MovieCandidate, recommendedBy = ""): AddMovieResult => {
      if (!userId) {
        return { ok: false, reason: "duplicate", movies };
      }
      const result = addMovieToDomain(movies, candidate, {
        userId,
        recommendedBy,
      });
      if (!result.ok) {
        show(t("toast.duplicate", { title: candidate.title }), "info");
        return result;
      }
      commit(result.movies);
      show(t("toast.added", { title: candidate.title }), "success");
      return result;
    },
    [movies, userId, commit, show, t],
  );

  const remove = useCallback(
    (id: string) => {
      const movie = movies.find((item) => item.id === id);
      commit(removeMovieFromDomain(movies, id));
      if (movie) show(t("toast.removed", { title: movie.title }), "info");
    },
    [movies, commit, show, t],
  );

  const markWatched = useCallback(
    (id: string) => {
      const movie = movies.find((item) => item.id === id);
      commit(markWatchedInDomain(movies, id));
      if (movie) show(t("toast.watched", { title: movie.title }), "success");
    },
    [movies, commit, show, t],
  );

  const markPending = useCallback(
    (id: string) => {
      const movie = movies.find((item) => item.id === id);
      commit(markPendingInDomain(movies, id));
      if (movie) show(t("toast.pending", { title: movie.title }), "info");
    },
    [movies, commit, show, t],
  );

  const rate = useCallback(
    (id: string, rating: number | null) => {
      commit(setRatingInDomain(movies, id, rating));
      show(t("toast.rated"), "success");
    },
    [movies, commit, show, t],
  );

  const setNotes = useCallback(
    (id: string, notes: string) => {
      commit(setNotesInDomain(movies, id, notes));
      show(t("toast.noteSaved"), "success");
    },
    [movies, commit, show, t],
  );

  const setRecommendedBy = useCallback(
    (id: string, value: string) => {
      commit(setRecommendedByInDomain(movies, id, value));
      show(t("toast.saved"), "success");
    },
    [movies, commit, show, t],
  );

  const importMovies = useCallback(
    (json: string): number => {
      if (!userId) return 0;
      try {
        const parsed = JSON.parse(json) as { movies?: unknown[] };
        const items = Array.isArray(parsed.movies)
          ? parsed.movies
          : Array.isArray(parsed)
            ? parsed
            : null;
        if (!items) throw new Error("invalid");

        let next = [...movies];
        let imported = 0;
        for (const raw of items) {
          const normalized = normalizeImported(raw);
          if (!normalized) continue;
          if (isDuplicate(next, normalized)) continue;
          next = [
            {
              ...normalized,
              id: crypto.randomUUID(),
              userId,
            },
            ...next,
          ];
          imported += 1;
        }
        commit(next);
        show(
          imported > 0
            ? t("profile.importSuccess", { count: imported })
            : t("profile.importError"),
          imported > 0 ? "success" : "info",
        );
        return imported;
      } catch {
        show(t("profile.importError"), "error");
        return 0;
      }
    },
    [movies, userId, commit, show, t],
  );

  const exportMovies = useCallback(() => {
    downloadJson(
      `keveky-${new Date().toISOString().slice(0, 10)}.json`,
      toExport(movies),
    );
    show(t("toast.exported"), "success");
  }, [movies, show, t]);

  const isInList = useCallback(
    (externalId: number) =>
      movies.some((movie) => movie.externalId === externalId),
    [movies],
  );

  const value = useMemo<MoviesValue>(
    () => ({
      movies,
      isLoading,
      add,
      remove,
      markWatched,
      markPending,
      rate,
      setNotes,
      setRecommendedBy,
      importMovies,
      exportMovies,
      isInList,
    }),
    [
      movies,
      isLoading,
      add,
      remove,
      markWatched,
      markPending,
      rate,
      setNotes,
      setRecommendedBy,
      importMovies,
      exportMovies,
      isInList,
    ],
  );

  return (
    <MoviesContext.Provider value={value}>{children}</MoviesContext.Provider>
  );
}

export function useMovies(): MoviesValue {
  const context = useContext(MoviesContext);
  if (!context) throw new Error("useMovies must be used inside MoviesProvider");
  return context;
}

export { updateMovie };
