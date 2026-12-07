"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Dices, Film, Sparkles, Star } from "lucide-react";
import { useI18n } from "@/i18n";
import { useMovies } from "@/lib/movies/MoviesProvider";
import { pickRandomPending } from "@/lib/domain/movies";
import { formatScore } from "@/lib/format";
import { Sheet } from "@/components/Sheet";
import { PosterImage } from "@/components/PosterImage";
import { StarRating } from "@/components/StarRating";
import type { Movie } from "@/lib/types";

export function RandomPickDialog({ onClose }: { onClose: () => void }) {
  const { t, locale } = useI18n();
  const { movies, markWatched } = useMovies();
  const [current, setCurrent] = useState<Movie | null>(() =>
    pickRandomPending(movies),
  );

  const pending = movies.filter((movie) => movie.status === "pending");
  const onlyOne = pending.length === 1;

  const drawAnother = () => {
    const next = pickRandomPending(movies, current?.id ?? null);
    if (next) setCurrent(next);
  };

  const accept = () => {
    if (!current) return;
    markWatched(current.id);
    onClose();
  };

  return (
    <Sheet open onClose={onClose} title={t("random.title")}>
      {!current ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-inset text-meta">
            <Film size={24} strokeWidth={1.5} aria-hidden />
          </span>
          <h3 className="section-title text-title">{t("random.emptyTitle")}</h3>
          <p className="mt-2 max-w-sm text-copy leading-relaxed text-body">
            {t("random.emptyBody")}
          </p>
          <Link href="/buscar" className="btn btn-primary mt-6" onClick={onClose}>
            {t("random.goToSearch")}
          </Link>
        </div>
      ) : (
        <div>
          <p className="label-caps mb-3">{t("random.picked")}</p>

          <div className="flex gap-4">
            <div className="poster-frame w-28 shrink-0 sm:w-36">
              <PosterImage
                src={current.posterUrl}
                alt={current.title}
                sizes="140px"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-serif text-title-lg font-bold leading-tight text-heading">
                {current.title}
              </h3>
              <p className="mt-1 text-small text-meta">
                {current.year ?? t("detail.unknown")}
                {current.genres.length > 0
                  ? ` · ${current.genres.slice(0, 2).join(", ")}`
                  : ""}
              </p>
              {current.voteAverage ? (
                <p
                  className="mt-2 inline-flex items-center gap-1 text-small text-meta"
                  aria-label={t("detail.tmdbScoreAria", {
                    score: formatScore(current.voteAverage, locale),
                  })}
                >
                  <Star
                    size={12}
                    className="text-green"
                    fill="currentColor"
                    aria-hidden
                  />
                  <span aria-hidden>
                    {t("detail.tmdbLabel")}{" "}
                    {formatScore(current.voteAverage, locale)}
                  </span>
                </p>
              ) : null}
              {current.rating ? (
                <div className="mt-2">
                  <StarRating value={current.rating} readOnly size={14} />
                </div>
              ) : null}
              <p className="mt-3 line-clamp-4 text-copy leading-relaxed text-body">
                {current.overview || t("detail.overviewEmpty")}
              </p>
              {current.recommendedBy && (
                <p className="mt-3 text-small text-meta">
                  {t("detail.recommendedBy")}:{" "}
                  <span className="text-strong">{current.recommendedBy}</span>
                </p>
              )}
            </div>
          </div>

          {onlyOne && (
            <p className="mt-4 text-small text-meta">{t("random.onlyOne")}</p>
          )}

          <div className="mt-6 flex flex-col gap-2">
            <button type="button" className="btn btn-primary btn-block" onClick={accept}>
              <Check size={18} aria-hidden />
              {t("random.markWatched")}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={drawAnother}
              >
                <Dices size={16} aria-hidden />
                {t("random.another")}
              </button>
              <Link
                href={`/pelicula/${current.id}`}
                className="btn btn-ghost"
                onClick={onClose}
              >
                {t("random.viewDetail")}
              </Link>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={onClose}
            >
              {t("random.close")}
            </button>
          </div>

          <p className="mt-4 text-center text-micro text-meta">
            {t("random.pendingOnly")}
          </p>
        </div>
      )}
    </Sheet>
  );
}

export function SurpriseButton({
  className = "btn btn-primary",
  label,
}: {
  className?: string;
  label?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <Sparkles size={18} aria-hidden />
        {label ?? t("pending.surprise")}
      </button>
      {open && <RandomPickDialog onClose={() => setOpen(false)} />}
    </>
  );
}
