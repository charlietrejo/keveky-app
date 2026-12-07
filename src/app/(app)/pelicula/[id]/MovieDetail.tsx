"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Pencil,
  RotateCcw,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";
import { useI18n } from "@/i18n";
import { useMovies } from "@/lib/movies/MoviesProvider";
import { formatDate, formatRuntime, formatScore } from "@/lib/format";
import { isTmdbImage, PosterImage } from "@/components/PosterImage";
import { StarRating } from "@/components/StarRating";
import { ConfirmDialog, Sheet } from "@/components/Sheet";
import { TextField } from "@/components/TextField";

export function MovieDetail({ id }: { id: string }) {
  const { t, locale } = useI18n();
  const { movies, isLoading, markWatched, markPending, rate, setNotes, setRecommendedBy, remove } =
    useMovies();
  const router = useRouter();
  const movie = movies.find((item) => item.id === id);

  const [notes, setNotesValue] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editRecommendation, setEditRecommendation] = useState(false);
  const [recommendationDraft, setRecommendationDraft] = useState("");

  if (isLoading) {
    return <div className="skeleton h-96 w-full rounded-panel" aria-hidden />;
  }

  if (!movie) {
    return (
      <div className="panel-flat mx-auto max-w-lg px-6 py-12 text-center">
        <h1 className="section-title">{t("detail.notFound")}</h1>
        <p className="mt-2 text-copy text-body">{t("detail.notFoundBody")}</p>
        <Link href="/por-ver" className="btn btn-primary mt-6">
          {t("nav.pending")}
        </Link>
      </div>
    );
  }

  const watched = movie.status === "watched";
  const notesValue = notes ?? movie.notes ?? "";
  const notesDirty = notesValue !== (movie.notes ?? "");

  const confirmRemoval = () => {
    remove(movie.id);
    setConfirmDelete(false);
    router.replace(watched ? "/vistas" : "/por-ver");
  };

  return (
    <div>
      <Link
        href={watched ? "/vistas" : "/por-ver"}
        className="mb-4 inline-flex items-center gap-2 text-small text-meta hover:text-heading"
      >
        <ArrowLeft size={14} aria-hidden />
        {watched ? t("nav.watched") : t("nav.pending")}
      </Link>

      {isTmdbImage(movie.backdropUrl) && (
        <div className="bleed-gutter relative -mb-18 h-45 overflow-hidden md:h-65 md:rounded-panel">
          <Image
            src={movie.backdropUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/50 to-transparent" />
        </div>
      )}

      <div className="relative flex flex-col gap-6 md:flex-row md:gap-8">
        <div className="poster-frame w-38 shrink-0 self-start shadow-control md:w-52">
          <PosterImage
            src={movie.posterUrl}
            alt={movie.title}
            priority
            sizes="210px"
          />
        </div>

        <div className="min-w-0 flex-1 md:pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`badge ${watched ? "badge-watched" : "badge-pending"}`}>
              {watched ? (
                <Check size={11} strokeWidth={3} aria-hidden />
              ) : null}
              {watched ? t("detail.watchedBadge") : t("detail.pendingBadge")}
            </span>
            {movie.recommendedBy && (
              <span className="inline-flex items-center gap-1 text-micro text-meta">
                <UserRound size={12} aria-hidden />
                {t("detail.recommendedBy")}: {movie.recommendedBy}
              </span>
            )}
          </div>

          <h1 className="mt-2 font-serif text-display font-bold leading-display text-heading md:text-display-lg">
            {movie.title}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-meta">
            <span>{movie.year ?? t("detail.unknown")}</span>
            {movie.voteAverage ? (
              <>
                <span aria-hidden>·</span>
                <span
                  className="inline-flex items-center gap-1"
                  aria-label={t("detail.tmdbScoreAria", {
                    score: formatScore(movie.voteAverage, locale),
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
                    {formatScore(movie.voteAverage, locale)}
                  </span>
                </span>
              </>
            ) : null}
            {movie.runtime ? (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} aria-hidden />
                  {formatRuntime(movie.runtime, locale)}
                </span>
              </>
            ) : null}
            {movie.genres.length > 0 && (
              <>
                <span aria-hidden>·</span>
                <span>{movie.genres.join(", ")}</span>
              </>
            )}
          </div>

          {watched && (
            <div className="mt-4">
              <p className="label-caps mb-1">{t("detail.rating")}</p>
              <StarRating
                value={movie.rating}
                onChange={(value) => rate(movie.id, value)}
              />
              <p className="mt-1 text-micro text-meta">
                {movie.rating
                  ? t("detail.yourRating", { rating: movie.rating })
                  : t("detail.ratePrompt")}
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {watched ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => markPending(movie.id)}
              >
                <RotateCcw size={16} aria-hidden />
                {t("detail.markPending")}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => markWatched(movie.id)}
              >
                <CheckCircle2 size={17} aria-hidden />
                {t("detail.markWatched")}
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setRecommendationDraft(movie.recommendedBy ?? "");
                setEditRecommendation(true);
              }}
            >
              <Pencil size={15} aria-hidden />
              {t("detail.editRecommendation")}
            </button>
            <button
              type="button"
              className="btn btn-danger ml-auto"
              aria-label={t("detail.deleteMovie")}
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={16} aria-hidden />
              <span className="hidden sm:inline">{t("detail.deleteMovie")}</span>
            </button>
          </div>

          <p className="mt-4 text-micro text-meta">
            {t("detail.addedOn", { date: formatDate(movie.addedAt, locale) })}
            {watched && movie.watchedAt
              ? ` · ${t("detail.watchedOn", {
                  date: formatDate(movie.watchedAt, locale),
                })}`
              : ""}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[1.6fr_1fr]">
        <div>
          <section>
            <h2 className="section-title mb-2 text-title-sm">{t("detail.overview")}</h2>
            <p className="review-body max-w-prose">
              {movie.overview || t("detail.overviewEmpty")}
            </p>
          </section>

          {movie.cast && movie.cast.length > 0 && (
            <section className="mt-7">
              <h2 className="label-caps mb-2">{t("detail.cast")}</h2>
              <div className="flex flex-wrap gap-2">
                {movie.cast.map((name) => (
                  <span
                    key={name}
                    className="rounded-control border border-divider px-2 py-1 text-small text-strong"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="mt-8">
            <h2 className="section-title mb-2 text-title-sm">{t("detail.notes")}</h2>
            <textarea
              className="input"
              value={notesValue}
              onChange={(event) => setNotesValue(event.target.value)}
              placeholder={t("detail.notesPlaceholder")}
              rows={4}
              maxLength={2000}
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!notesDirty}
                onClick={() => {
                  setNotes(movie.id, notesValue);
                  setNotesValue(notesValue.trim());
                }}
              >
                {t("detail.saveNotes")}
              </button>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="panel-flat">
            <h2 className="label-caps mb-2">{t("detail.genres")}</h2>
            <p className="text-copy text-strong">
              {movie.genres.length > 0
                ? movie.genres.join(" · ")
                : t("detail.unknown")}
            </p>
            <hr className="divider my-3" />
            <h2 className="label-caps mb-1">{t("detail.runtime")}</h2>
            <p className="text-copy text-strong">
              {formatRuntime(movie.runtime, locale)}
            </p>
            <hr className="divider my-3" />
            <h2 className="label-caps mb-1">{t("detail.tmdbRating")}</h2>
            <p className="text-copy text-strong">
              {movie.voteAverage
                ? `${formatScore(movie.voteAverage, locale)} / 10`
                : t("detail.unknown")}
            </p>
            <hr className="divider my-3" />
            <h2 className="label-caps mb-1">{t("detail.recommendedBy")}</h2>
            <p className="text-copy text-strong">
              {movie.recommendedBy ?? t("detail.unknown")}
            </p>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={t("detail.deleteTitle", { title: movie.title })}
        body={t("detail.deleteBody")}
        confirmLabel={t("common.delete")}
        onConfirm={confirmRemoval}
        onClose={() => setConfirmDelete(false)}
        danger
      />

      <Sheet
        open={editRecommendation}
        onClose={() => setEditRecommendation(false)}
        title={t("detail.editRecommendation")}
      >
        <TextField
          label={t("search.recommendedBy")}
          value={recommendationDraft}
          onChange={(event) => setRecommendationDraft(event.target.value)}
          placeholder={t("search.recommendedByPlaceholder")}
          maxLength={80}
        />
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setEditRecommendation(false)}
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setRecommendedBy(movie.id, recommendationDraft);
              setEditRecommendation(false);
            }}
          >
            {t("detail.saveRecommendation")}
          </button>
        </div>
      </Sheet>
    </div>
  );
}
