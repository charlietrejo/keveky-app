"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Plus, Search, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { useMovies } from "@/lib/movies/MoviesProvider";
import {
  countByStatus,
  filterMovies,
  genresOf,
  sortMovies,
} from "@/lib/domain/movies";
import { EmptyState, PageHeader } from "@/components/PageHeader";
import { PosterGrid } from "@/components/PosterCard";
import { SurpriseButton } from "@/components/RandomPick";
import type { SortKey } from "@/lib/types";
import type { TranslationKey } from "@/i18n/es";

const SORT_OPTIONS: { key: SortKey; label: TranslationKey }[] = [
  { key: "added", label: "pending.sortAdded" },
  { key: "title", label: "pending.sortTitle" },
  { key: "year", label: "pending.sortYear" },
  { key: "rating", label: "pending.sortRating" },
];

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index}>
          <div className="skeleton aspect-[2/3] w-full rounded-poster" />
          <div className="skeleton mt-2 h-3 w-4/5" />
          <div className="skeleton mt-2 h-2.5 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default function PendingPage() {
  const { t, locale } = useI18n();
  const { movies, isLoading } = useMovies();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("added");
  const [genre, setGenre] = useState<string | null>(null);

  const pending = useMemo(
    () => movies.filter((movie) => movie.status === "pending"),
    [movies],
  );
  const stats = countByStatus(movies);
  const genres = useMemo(() => genresOf(pending), [pending]);

  const visible = useMemo(
    () =>
      sortMovies(
        filterMovies(pending, { query, genre }),
        sort,
        locale,
      ),
    [pending, query, genre, sort, locale],
  );

  const hasFilters = query.trim().length > 0 || genre !== null;

  return (
    <div>
      <PageHeader
        eyebrow={t("common.appName")}
        title={t("pending.title")}
        subtitle={t("pending.subtitle")}
        actions={
          <>
            <Link
              href="/buscar"
              className="btn btn-ghost"
              aria-label={t("search.addToPending")}
            >
              <Plus size={17} aria-hidden />
              <span className="hidden sm:inline">
                {t("search.addToPending")}
              </span>
            </Link>
            <SurpriseButton className="btn btn-primary hidden md:inline-flex" />
          </>
        }
      />

      <section className="mb-5 hidden grid-cols-3 divide-x divide-divider rounded-panel border border-divider bg-inset sm:mb-7 sm:grid">
        {[
          { label: t("pending.statPending"), value: stats.pending },
          { label: t("pending.statWatched"), value: stats.watched },
          { label: t("pending.statTotal"), value: stats.pending + stats.watched },
        ].map((stat) => (
          <div key={stat.label} className="px-3 py-2 text-center sm:px-4 sm:py-3">
            <p className="font-serif text-title font-bold leading-none text-heading sm:text-title-lg">
              {stat.value}
            </p>
            <p className="label-caps mt-1 text-caption sm:mt-1 sm:text-caption">
              {stat.label}
            </p>
          </div>
        ))}
      </section>

      {pending.length > 0 && (
        <div className="mb-4 space-y-3 sm:mb-6">
          <div className="relative max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-meta"
              aria-hidden
            />
            <input
              type="search"
              className="input input-search pl-10"
              placeholder={t("pending.searchPlaceholder")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={t("pending.searchPlaceholder")}
            />
            {query && (
              <button
                type="button"
                className="icon-btn icon-btn-sm absolute right-1.5 top-1/2 -translate-y-1/2"
                onClick={() => setQuery("")}
                aria-label={t("common.clear")}
              >
                <X size={16} aria-hidden />
              </button>
            )}
          </div>

          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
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

          {genres.length > 1 && (
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              <button
                type="button"
                className="chip"
                aria-pressed={genre === null}
                onClick={() => setGenre(null)}
              >
                {t("pending.allGenres")}
              </button>
              {genres.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip"
                  aria-pressed={genre === item}
                  onClick={() => setGenre(genre === item ? null : item)}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {isLoading ? (
        <GridSkeleton />
      ) : pending.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={t("pending.emptyTitle")}
          body={t("pending.emptyBody")}
          action={{ href: "/buscar", label: t("pending.addFirst") }}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Search}
          title={t("pending.noResults")}
          body={t("pending.noResultsBody")}
        >
          {hasFilters && (
            <button
              type="button"
              className="btn btn-secondary mt-5"
              onClick={() => {
                setQuery("");
                setGenre(null);
              }}
            >
              {t("pending.clearFilters")}
            </button>
          )}
        </EmptyState>
      ) : (
        <>
          <h2 className="label-caps mb-3">
            {visible.length === 1
              ? t("pending.countLabelOne")
              : t("pending.countLabel", { count: visible.length })}
          </h2>
          <PosterGrid movies={visible} />
        </>
      )}
    </div>
  );
}
