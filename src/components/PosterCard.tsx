"use client";

import Link from "next/link";
import { Bookmark, Check, Star } from "lucide-react";
import { useI18n } from "@/i18n";
import { formatDate, formatScore } from "@/lib/format";
import { PosterImage } from "@/components/PosterImage";
import { StarRating } from "@/components/StarRating";
import type { Movie } from "@/lib/types";

interface PosterCardProps {
  movie: Movie;
  priority?: boolean;
  showStatus?: boolean;
}

export function PosterCard({ movie, priority, showStatus = true }: PosterCardProps) {
  const { t, locale } = useI18n();
  const watched = movie.status === "watched";

  return (
    <Link
      href={`/pelicula/${movie.id}`}
      className={`poster-card group ${watched ? "poster-card-watched" : ""}`}
    >
      <div className="poster-frame relative">
        <PosterImage
          src={movie.posterUrl}
          alt=""
          priority={priority}
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 190px"
        />

        {showStatus && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2">
            {watched ? (
              <span className="badge badge-watched shadow-poster">
                <Check size={11} strokeWidth={3} aria-hidden />
                {t("detail.watchedBadge")}
              </span>
            ) : (
              <span className="badge badge-pending shadow-poster">
                <Bookmark size={10} strokeWidth={3} aria-hidden />
                {t("detail.pendingBadge")}
              </span>
            )}
          </div>
        )}

        {watched && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-3 pb-2 pt-8">
            <p className="text-caption font-bold uppercase tracking-caps-sm text-white/90">
              {movie.watchedAt
                ? t("watched.watchedOn", {
                    date: formatDate(movie.watchedAt, locale),
                  })
                : t("detail.watchedBadge")}
            </p>
          </div>
        )}
      </div>

      <div className="mt-2 min-w-0">
        <h3 className="truncate text-copy font-bold leading-snug text-heading group-hover:text-heading">
          {movie.title}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-meta">
          <span>{movie.year ?? t("detail.unknown")}</span>
          {movie.voteAverage ? (
            <span
              className="inline-flex items-center gap-1"
              aria-label={t("detail.tmdbScoreAria", {
                score: formatScore(movie.voteAverage, locale),
              })}
            >
              <Star
                size={11}
                className="text-green"
                fill="currentColor"
                aria-hidden
              />
              <span aria-hidden>
                {t("detail.tmdbLabel")}{" "}
                {formatScore(movie.voteAverage, locale)}
              </span>
            </span>
          ) : null}
          {watched && movie.rating ? (
            <>
              <span aria-hidden>·</span>
              <StarRating value={movie.rating} readOnly size={12} />
            </>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export function PosterGrid({ movies }: { movies: Movie[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {movies.map((movie, index) => (
        <PosterCard key={movie.id} movie={movie} priority={index < 4} />
      ))}
    </div>
  );
}
