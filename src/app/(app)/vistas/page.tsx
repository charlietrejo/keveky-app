"use client";

import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useI18n } from "@/i18n";
import { useMovies } from "@/lib/movies/MoviesProvider";
import { sortMovies } from "@/lib/domain/movies";
import { EmptyState, PageHeader } from "@/components/PageHeader";
import { PosterGrid } from "@/components/PosterCard";
import type { SortKey } from "@/lib/types";
import type { TranslationKey } from "@/i18n/es";

const SORT_OPTIONS: { key: SortKey; label: TranslationKey }[] = [
  { key: "added", label: "pending.sortAdded" },
  { key: "title", label: "pending.sortTitle" },
  { key: "year", label: "pending.sortYear" },
  { key: "rating", label: "pending.sortRating" },
];

export default function WatchedPage() {
  const { t, locale } = useI18n();
  const { movies, isLoading } = useMovies();
  const [sort, setSort] = useState<SortKey>("added");

  const watched = useMemo(
    () => sortMovies(movies.filter((movie) => movie.status === "watched"), sort, locale),
    [movies, sort, locale],
  );

  return (
    <div>
      <PageHeader
        eyebrow={t("common.appName")}
        title={t("watched.title")}
        subtitle={t("watched.subtitle")}
      />

      {watched.length > 1 && (
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              className="chip"
              aria-pressed={sort === option.key}
              onClick={() => setSort(option.key)}
            >
              {t(option.label)}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index}>
              <div className="skeleton aspect-[2/3] w-full rounded-poster" />
              <div className="skeleton mt-2 h-3 w-4/5" />
            </div>
          ))}
        </div>
      ) : watched.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={t("watched.emptyTitle")}
          body={t("watched.emptyBody")}
          action={{ href: "/por-ver", label: t("watched.emptyCta") }}
        />
      ) : (
        <>
          <h2 className="label-caps mb-3">
            {watched.length === 1
              ? t("watched.countLabelOne")
              : t("watched.countLabel", { count: watched.length })}
          </h2>
          <PosterGrid movies={watched} />
        </>
      )}
    </div>
  );
}
