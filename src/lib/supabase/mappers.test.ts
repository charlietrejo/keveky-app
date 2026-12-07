import { describe, expect, it } from "vitest";
import {
  mapMovieRow,
  mapProfile,
  toMovieRow,
  type MovieRow,
} from "@/lib/supabase/mappers";
import type { Movie } from "@/lib/types";

const user = {
  id: "u1",
  email: "ana@example.com",
  created_at: "2026-01-01T00:00:00Z",
};

const row: MovieRow = {
  id: "m1",
  user_id: "u1",
  external_id: 603,
  title: "The Matrix",
  year: 1999,
  poster_url: "/matrix.jpg",
  backdrop_url: null,
  overview: "Un hacker descubre la verdad.",
  genres: ["Acción"],
  runtime: 136,
  cast_members: ["Keanu Reeves"],
  vote_average: "8.26",
  status: "watched",
  recommended_by: null,
  added_at: "2026-02-01T10:00:00Z",
  watched_at: "2026-02-02T10:00:00Z",
  rating: 4,
  notes: "Clásico.",
};

describe("mapProfile", () => {
  it("maps a profile row and falls back to a safe theme", () => {
    expect(
      mapProfile(user, {
        id: "u1",
        username: "ana",
        avatar_url: null,
        language: "en",
        theme: "neon",
        created_at: "2026-01-01T00:00:00Z",
      }),
    ).toEqual({
      id: "u1",
      username: "ana",
      email: "ana@example.com",
      avatarUrl: null,
      language: "en",
      theme: "system",
      createdAt: "2026-01-01T00:00:00Z",
    });
  });
});

describe("mapMovieRow", () => {
  it("maps a complete row and parses numeric scores", () => {
    expect(mapMovieRow(row)).toMatchObject({
      id: "m1",
      userId: "u1",
      externalId: 603,
      title: "The Matrix",
      cast: ["Keanu Reeves"],
      voteAverage: 8.3,
      status: "watched",
      watchedAt: "2026-02-02T10:00:00Z",
      rating: 4,
    });
  });

  it("clears the viewing date for pending movies", () => {
    expect(
      mapMovieRow({ ...row, status: "pending", rating: 8 }),
    ).toMatchObject({
      status: "pending",
      watchedAt: null,
      rating: null,
    });
  });
});

describe("toMovieRow", () => {
  it("maps a movie to snake_case with a normalized score", () => {
    const movie: Movie = {
      id: "m1",
      userId: "u1",
      externalId: 603,
      title: "The Matrix",
      year: 1999,
      posterUrl: null,
      backdropUrl: null,
      overview: "",
      genres: [],
      runtime: null,
      cast: [],
      voteAverage: 8.26,
      status: "pending",
      recommendedBy: "Marta",
      addedAt: "2026-02-01T10:00:00Z",
      watchedAt: null,
      rating: null,
      notes: null,
    };

    expect(toMovieRow("u1", movie)).toMatchObject({
      user_id: "u1",
      cast_members: [],
      vote_average: 8.3,
      recommended_by: "Marta",
    });
  });

  it("stores an invalid score as null", () => {
    const movie = {
      id: "m1",
      userId: "u1",
      externalId: 1,
      title: "Sin nota",
      year: null,
      posterUrl: null,
      backdropUrl: null,
      overview: "",
      genres: [],
      runtime: null,
      voteAverage: 42,
      status: "pending",
      recommendedBy: null,
      addedAt: "2026-02-01T10:00:00Z",
      watchedAt: null,
      rating: null,
      notes: null,
    } satisfies Movie;
    expect(toMovieRow("u1", movie).vote_average).toBeNull();
  });
});
