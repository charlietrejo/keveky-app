import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  backdropUrl,
  getMovie,
  mapMovie,
  mapSearchItem,
  posterUrl,
  scoreOf,
  searchMovies,
  TmdbError,
  TMDB_LANGUAGE,
  yearOf,
} from "@/lib/tmdb";

const originalFetch = globalThis.fetch;

function jsonResponse(
  body: unknown,
  init: { ok?: boolean; status?: number } = {},
): Response {
  return {
    ok: init.ok ?? true,
    status: init.status ?? 200,
    json: async () => body,
  } as Response;
}

function fetchMock() {
  return vi.mocked(globalThis.fetch);
}

beforeEach(() => {
  vi.stubEnv("TMDB_API_KEY", "test-key");
  globalThis.fetch = vi.fn();
});

afterEach(() => {
  vi.unstubAllEnvs();
  globalThis.fetch = originalFetch;
});

describe("image helpers", () => {
  it("builds poster URLs with the default and custom sizes", () => {
    expect(posterUrl("/movie.jpg")).toBe(
      "https://image.tmdb.org/t/p/w500/movie.jpg",
    );
    expect(posterUrl("/movie.jpg", "w342")).toBe(
      "https://image.tmdb.org/t/p/w342/movie.jpg",
    );
    expect(posterUrl(null)).toBeNull();
    expect(posterUrl(undefined)).toBeNull();
  });

  it("builds backdrop URLs with the default and custom sizes", () => {
    expect(backdropUrl("/still.jpg")).toBe(
      "https://image.tmdb.org/t/p/w1280/still.jpg",
    );
    expect(backdropUrl("/still.jpg", "w780")).toBe(
      "https://image.tmdb.org/t/p/w780/still.jpg",
    );
    expect(backdropUrl(null)).toBeNull();
  });
});

describe("yearOf", () => {
  it("extracts the four-digit year", () => {
    expect(yearOf("2024-02-27")).toBe(2024);
    expect(yearOf("1999-03-31")).toBe(1999);
  });

  it("returns null when the date is missing or invalid", () => {
    expect(yearOf(undefined)).toBeNull();
    expect(yearOf("")).toBeNull();
    expect(yearOf("abcd-01-01")).toBeNull();
  });
});

describe("scoreOf", () => {
  it("rounds a valid TMDB score to one decimal", () => {
    expect(scoreOf(8.25, 1200)).toBe(8.3);
    expect(scoreOf(7, 2)).toBe(7);
    expect(scoreOf(10, 10)).toBe(10);
  });

  it("returns null when there is no score or no votes", () => {
    expect(scoreOf(undefined, 10)).toBeNull();
    expect(scoreOf(0, 0)).toBeNull();
    expect(scoreOf(8.2, 0)).toBeNull();
    expect(scoreOf(8.2, undefined)).toBe(8.2);
    expect(scoreOf(11, 10)).toBeNull();
    expect(scoreOf(Number.NaN, 10)).toBeNull();
  });
});

describe("mapSearchItem", () => {
  it("maps a TMDB search result", () => {
    expect(
      mapSearchItem({
        id: 693134,
        title: "  Dune: Part Two  ",
        release_date: "2024-02-27",
        poster_path: "/dune.jpg",
        vote_average: 8.3,
        vote_count: 1200,
      }),
    ).toEqual({
      externalId: 693134,
      title: "Dune: Part Two",
      year: 2024,
      posterUrl: "https://image.tmdb.org/t/p/w342/dune.jpg",
      voteAverage: 8.3,
    });
  });

  it("falls back when title and poster are missing", () => {
    expect(mapSearchItem({ id: 1 })).toEqual({
      externalId: 1,
      title: "—",
      year: null,
      posterUrl: null,
      voteAverage: null,
    });
  });
});

describe("mapMovie", () => {
  it("maps the movie detail payload", () => {
    const mapped = mapMovie({
      id: 603,
      title: "  The Matrix ",
      release_date: "1999-03-31",
      poster_path: "/matrix.jpg",
      backdrop_path: "/matrix-backdrop.jpg",
      overview: "  Un hacker descubre la verdad. ",
      genres: [
        { id: 28, name: "Acción" },
        { id: 878, name: "Ciencia ficción" },
      ],
      runtime: 136,
      vote_average: 8.7,
      vote_count: 25000,
      credits: {
        cast: Array.from({ length: 8 }, (_, index) => ({
          name: `Actor ${index + 1}`,
        })),
      },
    });

    expect(mapped).toEqual({
      externalId: 603,
      title: "The Matrix",
      year: 1999,
      posterUrl: "https://image.tmdb.org/t/p/w500/matrix.jpg",
      backdropUrl: "https://image.tmdb.org/t/p/w1280/matrix-backdrop.jpg",
      overview: "Un hacker descubre la verdad.",
      genres: ["Acción", "Ciencia ficción"],
      runtime: 136,
      cast: [
        "Actor 1",
        "Actor 2",
        "Actor 3",
        "Actor 4",
        "Actor 5",
        "Actor 6",
      ],
      voteAverage: 8.7,
    });
  });

  it("fills in defaults for missing fields", () => {
    expect(
      mapMovie({
        id: 7,
        title: "",
        runtime: 0,
      }),
    ).toEqual({
      externalId: 7,
      title: "—",
      year: null,
      posterUrl: null,
      backdropUrl: null,
      overview: "",
      genres: [],
      runtime: null,
      cast: [],
      voteAverage: null,
    });
  });
});

describe("TMDB_LANGUAGE", () => {
  it("maps app locales to TMDB locales", () => {
    expect(TMDB_LANGUAGE).toEqual({ es: "es-MX", en: "en-US" });
  });
});

describe("searchMovies", () => {
  it("queries TMDB, drops results without a title and caps at 20", async () => {
    const results = [
      { id: 1, title: "Dune", release_date: "2021-09-15" },
      { id: 2, release_date: "2020-01-01" },
      ...Array.from({ length: 25 }, (_, index) => ({
        id: index + 10,
        title: `Movie ${index + 10}`,
      })),
    ];
    fetchMock().mockResolvedValueOnce(jsonResponse({ results }));

    const movies = await searchMovies("dune", "es");

    expect(movies).toHaveLength(20);
    expect(movies[0]).toMatchObject({ externalId: 1, title: "Dune", year: 2021 });
    expect(movies.some((movie) => movie.externalId === 2)).toBe(false);

    const url = new URL(String(fetchMock().mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe(
      "https://api.themoviedb.org/3/search/movie",
    );
    expect(url.searchParams.get("query")).toBe("dune");
    expect(url.searchParams.get("language")).toBe("es-MX");
    expect(url.searchParams.get("include_adult")).toBe("false");
    expect(url.searchParams.get("page")).toBe("1");
    expect(url.searchParams.get("api_key")).toBe("test-key");
  });

  it("returns an empty list when TMDB has no results", async () => {
    fetchMock().mockResolvedValueOnce(jsonResponse({}));
    await expect(searchMovies("nada", "en")).resolves.toEqual([]);
  });
});

describe("getMovie", () => {
  it("requests credits and maps the detail", async () => {
    fetchMock().mockResolvedValueOnce(
      jsonResponse({
        id: 27205,
        title: "Inception",
        release_date: "2010-07-16",
        runtime: 148,
        genres: [{ id: 878, name: "Science Fiction" }],
        credits: { cast: [{ name: "Leonardo DiCaprio" }] },
      }),
    );

    const movie = await getMovie(27205, "en");

    expect(movie).toMatchObject({
      externalId: 27205,
      title: "Inception",
      year: 2010,
      runtime: 148,
      genres: ["Science Fiction"],
      cast: ["Leonardo DiCaprio"],
    });

    const url = new URL(String(fetchMock().mock.calls[0][0]));
    expect(url.pathname).toBe("/3/movie/27205");
    expect(url.searchParams.get("language")).toBe("en-US");
    expect(url.searchParams.get("append_to_response")).toBe("credits");
  });

  it("throws a TmdbError when TMDB responds with an error", async () => {
    fetchMock().mockResolvedValueOnce(
      jsonResponse({}, { ok: false, status: 500 }),
    );

    await expect(getMovie(1, "es")).rejects.toMatchObject({
      name: "TmdbError",
      status: 502,
    });
  });
});

describe("missing API key", () => {
  it("throws a 503 TmdbError before calling the network", async () => {
    vi.stubEnv("TMDB_API_KEY", "");

    await expect(searchMovies("dune", "es")).rejects.toBeInstanceOf(TmdbError);
    await expect(searchMovies("dune", "es")).rejects.toMatchObject({
      status: 503,
    });
    expect(fetchMock()).not.toHaveBeenCalled();
  });
});
