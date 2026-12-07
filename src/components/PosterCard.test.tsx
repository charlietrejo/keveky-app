import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nProvider } from "@/i18n";
import { PosterCard } from "@/components/PosterCard";
import type { Movie } from "@/lib/types";

/**
 * Guards the TMDB score contract documented in letterboxd.design.md §5.2:
 * the community score must stay visible on the card, must keep one decimal,
 * and must never be merged into the personal 1–5 rating.
 */
function buildMovie(overrides: Partial<Movie> = {}): Movie {
  return {
    id: "movie-1",
    userId: "user-1",
    externalId: 603,
    title: "Matrix",
    year: 1999,
    posterUrl: null,
    backdropUrl: null,
    overview: "",
    genres: [],
    runtime: 136,
    cast: [],
    voteAverage: 8.3,
    status: "pending",
    recommendedBy: null,
    addedAt: "2026-01-01T00:00:00.000Z",
    watchedAt: null,
    rating: null,
    notes: null,
    ...overrides,
  };
}

function renderCard(movie: Movie) {
  return render(
    <I18nProvider>
      <PosterCard movie={movie} />
    </I18nProvider>,
  );
}

describe("PosterCard TMDB score", () => {
  it("shows the score with one decimal and the TMDB label", () => {
    renderCard(buildMovie());

    const score = screen.getByLabelText("Calificación de TMDB: 8.3 de 10");
    expect(score).toHaveTextContent("TMDB 8.3");
  });

  it("hides the score when TMDB has no votes", () => {
    renderCard(buildMovie({ voteAverage: null }));

    expect(screen.queryByLabelText(/Calificación de TMDB/)).toBeNull();
  });

  it("keeps the personal rating separate from the TMDB score", () => {
    renderCard(
      buildMovie({
        status: "watched",
        watchedAt: "2026-02-01T00:00:00.000Z",
        rating: 4,
      }),
    );

    expect(
      screen.getByLabelText("Calificación de TMDB: 8.3 de 10"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Le diste 4 de 5")).toBeInTheDocument();
  });
});
