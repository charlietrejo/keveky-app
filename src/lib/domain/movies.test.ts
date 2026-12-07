import { describe, expect, it } from "vitest";
import type { Movie, MovieCandidate } from "@/lib/types";
import {
  addMovie,
  countByStatus,
  filterMovies,
  genresOf,
  isDuplicate,
  markPending,
  markWatched,
  normalizeTitle,
  normalizeVoteAverage,
  pickRandomPending,
  removeMovie,
  setNotes,
  setRating,
  sortMovies,
  toExport,
  updateMovie,
} from "@/lib/domain/movies";

const candidate: MovieCandidate = {
  externalId: 603,
  title: "The Matrix",
  year: 1999,
  posterUrl: "/matrix.jpg",
  backdropUrl: null,
  overview: "Un hacker descubre la verdad.",
  genres: ["Acción", "Ciencia ficción"],
  runtime: 136,
  cast: ["Keanu Reeves", "Laurence Fishburne"],
  voteAverage: 8.2,
};

const second: MovieCandidate = {
  externalId: 13,
  title: "Forrest Gump",
  year: 1994,
  posterUrl: "/gump.jpg",
  backdropUrl: null,
  overview: "La vida de Forrest.",
  genres: ["Drama", "Romance"],
  runtime: 142,
  voteAverage: 8.5,
};

function find(list: Movie[], id: string): Movie {
  const movie = list.find((item) => item.id === id);
  if (!movie) throw new Error(`movie ${id} not found`);
  return movie;
}

function seed(): Movie[] {
  const first = addMovie([], candidate, { userId: "u1", id: "m1" });
  if (!first.ok) throw new Error("seed failed");
  const next = addMovie(first.movies, second, { userId: "u1", id: "m2" });
  if (!next.ok) throw new Error("seed failed");
  return next.movies;
}

describe("normalizeVoteAverage", () => {
  it("keeps a valid score with one decimal", () => {
    expect(normalizeVoteAverage(8.25)).toBe(8.3);
    expect(normalizeVoteAverage(7)).toBe(7);
    expect(normalizeVoteAverage(10)).toBe(10);
  });

  it("rejects missing, zero and out-of-range values", () => {
    expect(normalizeVoteAverage(undefined)).toBeNull();
    expect(normalizeVoteAverage(null)).toBeNull();
    expect(normalizeVoteAverage(0)).toBeNull();
    expect(normalizeVoteAverage(11)).toBeNull();
    expect(normalizeVoteAverage(Number.NaN)).toBeNull();
  });
});

describe("addMovie", () => {
  it("adds a candidate as pending with a snapshot of its data", () => {
    const result = addMovie([], candidate, {
      userId: "u1",
      id: "m1",
      recommendedBy: "  Ana  ",
      now: new Date("2026-01-02T10:00:00Z"),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.movies).toHaveLength(1);
    expect(result.movie).toMatchObject({
      id: "m1",
      userId: "u1",
      externalId: 603,
      status: "pending",
      recommendedBy: "Ana",
      addedAt: "2026-01-02T10:00:00.000Z",
      watchedAt: null,
      rating: null,
      cast: ["Keanu Reeves", "Laurence Fishburne"],
      voteAverage: 8.2,
    });
  });

  it("refuses a duplicate by external id", () => {
    const list = seed();
    const result = addMovie(list, { ...candidate, title: "Otro título" }, { userId: "u1" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("duplicate");
    expect(result.movies).toHaveLength(2);
  });

  it("refuses a duplicate by title and year even with another id", () => {
    const list = seed();
    expect(isDuplicate(list, { ...candidate, externalId: 999 })).toBe(true);
    expect(isDuplicate(list, { ...candidate, externalId: 999, year: 2000 })).toBe(false);
  });

  it("stores an empty recommendation as null", () => {
    const result = addMovie([], candidate, { userId: "u1", recommendedBy: "   " });
    expect(result.ok && result.movie.recommendedBy).toBeNull();
  });
});

describe("status changes", () => {
  it("marks a movie watched with the viewing date", () => {
    const list = markWatched(seed(), "m1", new Date("2026-03-04T20:00:00Z"));
    expect(find(list, "m1").status).toBe("watched");
    expect(find(list, "m1").watchedAt).toBe("2026-03-04T20:00:00.000Z");
  });

  it("reverts to pending and clears the viewing date", () => {
    const watched = markWatched(seed(), "m1");
    const pending = markPending(watched, "m1");
    expect(find(pending, "m1").status).toBe("pending");
    expect(find(pending, "m1").watchedAt).toBeNull();
  });

  it("counts both states", () => {
    const list = markWatched(seed(), "m1");
    expect(countByStatus(list)).toEqual({ pending: 1, watched: 1 });
  });
});

describe("ratings and notes", () => {
  it("clamps ratings between 1 and 5", () => {
    const list = seed();
    expect(find(setRating(list, "m1", 9), "m1").rating).toBe(5);
    expect(find(setRating(list, "m1", -2), "m1").rating).toBe(1);
    expect(find(setRating(list, "m1", 3.6), "m1").rating).toBe(4);
    expect(find(setRating(list, "m1", null), "m1").rating).toBeNull();
  });

  it("trims notes and stores blank notes as null", () => {
    const list = seed();
    expect(find(setNotes(list, "m1", "  ver con Ana  "), "m1").notes).toBe("ver con Ana");
    expect(find(setNotes(list, "m1", "   "), "m1").notes).toBeNull();
  });
});

describe("filtering and sorting", () => {
  it("filters by status, genre and query", () => {
    const list = markWatched(seed(), "m1");
    expect(filterMovies(list, { status: "watched" })).toHaveLength(1);
    expect(filterMovies(list, { genre: "Drama" })[0].title).toBe("Forrest Gump");
    expect(filterMovies(list, { query: "matriz" })).toHaveLength(0);
    expect(filterMovies(list, { query: "matrix" })).toHaveLength(1);
  });

  it("normalizes accents and punctuation", () => {
    expect(normalizeTitle("¡Amélie!")).toBe("amelie");
  });

  it("sorts by title, year, rating and added date", () => {
    const list = seed();
    const rated = setRating(list, "m2", 5);
    expect(sortMovies(rated, "title", "es")[0].title).toBe("Forrest Gump");
    expect(sortMovies(rated, "year", "es")[0].title).toBe("The Matrix");
    expect(sortMovies(rated, "rating", "es")[0].title).toBe("Forrest Gump");
    expect(sortMovies(rated, "added", "es")).toHaveLength(2);
  });

  it("lists unique genres", () => {
    expect(genresOf(seed())).toEqual([
      "Acción",
      "Ciencia ficción",
      "Drama",
      "Romance",
    ]);
  });
});

describe("random pick", () => {
  it("only proposes pending movies", () => {
    const list = markWatched(seed(), "m1");
    const pick = pickRandomPending(list);
    expect(pick?.id).toBe("m2");
  });

  it("returns null when there is nothing pending", () => {
    const list = markWatched(markWatched(seed(), "m1"), "m2");
    expect(pickRandomPending(list)).toBeNull();
  });

  it("does not repeat the excluded movie when there is an alternative", () => {
    const list = seed();
    for (let i = 0; i < 10; i += 1) {
      expect(pickRandomPending(list, "m1")?.id).toBe("m2");
    }
  });

  it("may repeat the excluded movie when it is the only pending one", () => {
    const list = markWatched(seed(), "m2");
    expect(pickRandomPending(list, "m1")?.id).toBe("m1");
  });
});

describe("deletion and export", () => {
  it("removes a movie by id", () => {
    expect(removeMovie(seed(), "m1").map((movie) => movie.id)).toEqual(["m2"]);
  });

  it("updates a movie without mutating the original list", () => {
    const list = seed();
    const updated = updateMovie(list, "m1", { title: "Matrix" });
    expect(find(list, "m1").title).toBe("The Matrix");
    expect(find(updated, "m1").title).toBe("Matrix");
  });

  it("exports a versioned JSON payload", () => {
    const payload = toExport(seed(), new Date("2026-05-01T00:00:00Z"));
    expect(payload.version).toBe(1);
    expect(payload.exportedAt).toBe("2026-05-01T00:00:00.000Z");
    expect(payload.movies).toHaveLength(2);
  });
});
