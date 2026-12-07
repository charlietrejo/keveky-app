"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Loader2, Plus, Search, Star, WifiOff, X } from "lucide-react";
import { useI18n } from "@/i18n";
import { useMovies } from "@/lib/movies/MoviesProvider";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { formatScore } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { PosterImage } from "@/components/PosterImage";
import { Sheet } from "@/components/Sheet";
import { TextField } from "@/components/TextField";
import type { MovieCandidate, SearchResult } from "@/lib/types";

async function fetchSearch(query: string, locale: string): Promise<SearchResult[]> {
  const response = await fetch(
    `/api/tmdb/search?q=${encodeURIComponent(query)}&language=${locale}`,
  );
  if (!response.ok) throw new Error("tmdb_unavailable");
  const data = (await response.json()) as { results: SearchResult[] };
  return data.results;
}

async function fetchDetail(id: number, locale: string): Promise<MovieCandidate> {
  const response = await fetch(`/api/tmdb/movie/${id}?language=${locale}`);
  if (!response.ok) throw new Error("tmdb_unavailable");
  const data = (await response.json()) as { movie: MovieCandidate };
  return data.movie;
}

export default function SearchPage() {
  const { t, locale } = useI18n();
  const { add, movies } = useMovies();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [recommendedBy, setRecommendedBy] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const debounced = useDebouncedValue(query.trim(), 400);
  const enabled = debounced.length >= 2;

  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ["tmdb-search", debounced, locale],
    queryFn: () => fetchSearch(debounced, locale),
    enabled,
    staleTime: 1000 * 60 * 30,
    retry: 1,
  });

  const results = data ?? [];

  const localMovieFor = (externalId: number) =>
    movies.find((movie) => movie.externalId === externalId);

  const openAdd = (result: SearchResult) => {
    setSelected(result);
    setRecommendedBy("");
    setAddError(null);
  };

  const confirmAdd = async () => {
    if (!selected) return;
    setAdding(true);
    setAddError(null);
    try {
      const candidate = await fetchDetail(selected.externalId, locale);
      add(candidate, recommendedBy);
      setSelected(null);
    } catch {
      setAddError(t("search.apiError"));
    } finally {
      setAdding(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={t("common.appName")}
        title={t("search.title")}
        subtitle={t("search.subtitle")}
      />

      <div className="relative max-w-xl">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-meta"
          aria-hidden
        />
        <input
          type="search"
          autoFocus
          className="input input-search min-h-12 pl-11 text-lead"
          placeholder={t("search.placeholder")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={t("search.placeholder")}
        />
        {query && (
          <button
            type="button"
            className="icon-btn icon-btn-sm absolute right-2 top-1/2 -translate-y-1/2"
            onClick={() => setQuery("")}
            aria-label={t("common.clear")}
          >
            <X size={17} aria-hidden />
          </button>
        )}
      </div>

      <div className="mt-6" aria-live="polite">
        {!enabled && (
          <div className="panel-flat flex flex-col items-center px-6 py-12 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-inset text-meta">
              <Search size={24} strokeWidth={1.5} aria-hidden />
            </span>
            <p className="section-title text-title-sm">{t("search.title")}</p>
            <p className="mt-2 text-copy text-body">{t("search.hint")}</p>
          </div>
        )}

        {enabled && isFetching && (
          <div className="flex items-center gap-2 text-copy text-meta">
            <Loader2 size={16} className="animate-spin text-green" aria-hidden />
            {t("search.searching")}
          </div>
        )}

        {enabled && !isFetching && error && (
          <div className="panel-flat flex flex-col items-center px-6 py-10 text-center">
            <WifiOff size={24} className="mb-3 text-meta" aria-hidden />
            <p className="text-subtitle font-bold text-heading">{t("search.apiError")}</p>
            <button
              type="button"
              className="btn btn-secondary mt-4"
              onClick={() => refetch()}
            >
              {t("common.retry")}
            </button>
          </div>
        )}

        {enabled && !isFetching && !error && results.length === 0 && (
          <div className="panel-flat px-6 py-10 text-center">
            <p className="section-title text-title-sm">{t("search.noResults")}</p>
            <p className="mt-2 text-copy text-body">{t("search.noResultsBody")}</p>
          </div>
        )}

        {enabled && results.length > 0 && (
          <>
            <p className="label-caps mb-3">
              {t("search.resultsFor", { query: debounced })}
            </p>
            <ul className="space-y-2">
              {results.map((result) => {
                const local = localMovieFor(result.externalId);
                return (
                  <li
                    key={result.externalId}
                    className="flex items-center gap-3 rounded-panel border border-divider bg-inset p-2 sm:gap-4 sm:p-3"
                  >
                    <div className="poster-frame w-14 shrink-0 sm:w-16">
                      <PosterImage
                        src={result.posterUrl}
                        alt={result.title}
                        sizes="64px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-subtitle font-bold text-heading">
                        {result.title}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-small text-meta">
                        <span>{result.year ?? t("detail.unknown")}</span>
                        {result.voteAverage ? (
                          <span
                            className="inline-flex items-center gap-1"
                            aria-label={t("detail.tmdbScoreAria", {
                              score: formatScore(result.voteAverage, locale),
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
                              {formatScore(result.voteAverage, locale)}
                            </span>
                          </span>
                        ) : null}
                      </p>
                    </div>
                    {local ? (
                      <a
                        href={`/pelicula/${local.id}`}
                        className="inline-flex min-h-11 shrink-0 items-center gap-2 px-2 text-micro font-bold uppercase tracking-caps-sm text-green"
                      >
                        <Check size={14} aria-hidden />
                        <span className="hidden sm:inline">
                          {t("search.alreadyAdded")}
                        </span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary shrink-0"
                        onClick={() => openAdd(result)}
                      >
                        <Plus size={15} aria-hidden />
                        <span className="hidden sm:inline">{t("search.addButton")}</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <p className="mt-8 text-micro text-meta">{t("search.attribution")}</p>

      <Sheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={t("search.addDialogTitle")}
      >
        {selected && (
          <div>
            <div className="flex gap-3">
              <div className="poster-frame w-18 shrink-0">
                <PosterImage
                  src={selected.posterUrl}
                  alt={selected.title}
                  sizes="72px"
                />
              </div>
              <div className="min-w-0 pt-1">
                <p className="text-body-lg font-bold leading-snug text-heading">
                  {selected.title}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-small text-meta">
                  <span>{selected.year ?? t("detail.unknown")}</span>
                  {selected.voteAverage ? (
                    <span
                      className="inline-flex items-center gap-1"
                      aria-label={t("detail.tmdbScoreAria", {
                        score: formatScore(selected.voteAverage, locale),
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
                        {formatScore(selected.voteAverage, locale)}
                      </span>
                    </span>
                  ) : null}
                </p>
              </div>
            </div>

            <p className="mt-4 text-copy leading-relaxed text-body">
              {t("search.addDialogBody")}
            </p>

            <div className="mt-4">
              <TextField
                label={`${t("search.recommendedBy")} (${t("common.optional")})`}
                placeholder={t("search.recommendedByPlaceholder")}
                value={recommendedBy}
                onChange={(event) => setRecommendedBy(event.target.value)}
                maxLength={80}
              />
            </div>

            {addError && <p className="mt-3 field-error">{addError}</p>}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setSelected(null)}
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={confirmAdd}
                disabled={adding}
              >
                {adding && <Loader2 size={16} className="animate-spin" aria-hidden />}
                {t("search.confirmAdd")}
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
