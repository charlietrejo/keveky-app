import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadCloudMovies, saveCloudMovies } from "@/lib/supabase/movies";
import type { Movie } from "@/lib/types";

const mocks = vi.hoisted(() => ({ client: {} as Record<string, unknown> }));

vi.mock("@/lib/supabase/client", () => ({
  getSupabaseClient: () => mocks.client,
}));

const movie: Movie = {
  id: "m1",
  userId: "u1",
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
  addedAt: "2026-02-01T10:00:00Z",
  watchedAt: null,
  rating: null,
  notes: null,
};

beforeEach(() => {
  mocks.client = {};
});

describe("loadCloudMovies", () => {
  it("maps rows returned by Supabase", async () => {
    const rows = [
      {
        id: "m1",
        user_id: "u1",
        external_id: 603,
        title: "Matrix",
        year: 1999,
        poster_url: null,
        backdrop_url: null,
        overview: "",
        genres: [],
        runtime: 136,
        cast_members: [],
        vote_average: "8.3",
        status: "pending",
        recommended_by: null,
        added_at: "2026-02-01T10:00:00Z",
        watched_at: null,
        rating: null,
        notes: null,
      },
    ];
    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn(() => chain),
      order: vi.fn(async () => ({ data: rows, error: null })),
    };
    mocks.client.from = vi.fn(() => chain);

    await expect(loadCloudMovies("u1")).resolves.toEqual([movie]);
    expect(chain.eq).toHaveBeenCalledWith("user_id", "u1");
  });

  it("returns an empty list when Supabase sends null data", async () => {
    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn(() => chain),
      order: vi.fn(async () => ({ data: null, error: null })),
    };
    mocks.client.from = vi.fn(() => chain);

    await expect(loadCloudMovies("u1")).resolves.toEqual([]);
  });

  it("throws when the query fails", async () => {
    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn(() => chain),
      order: vi.fn(async () => ({ data: null, error: { message: "boom" } })),
    };
    mocks.client.from = vi.fn(() => chain);

    await expect(loadCloudMovies("u1")).rejects.toThrow("boom");
  });
});

describe("saveCloudMovies", () => {
  function deleteChain(result: { error: { message: string } | null }) {
    const chain = {
      eq: vi.fn(() => chain),
      in: vi.fn(() => chain),
      then: (
        resolve: (value: typeof result) => unknown,
        reject?: (reason: unknown) => unknown,
      ) => Promise.resolve(result).then(resolve, reject),
    };
    return chain;
  }

  it("upserts the current list and deletes only removed ids", async () => {
    const removal = deleteChain({ error: null });
    const upsert = vi.fn(async () => ({ error: null }));
    const client = {
      from: vi.fn(() => ({
        upsert,
        delete: vi.fn(() => removal),
      })),
    };
    mocks.client = client;

    await expect(
      saveCloudMovies("u1", [movie], [{ ...movie, id: "m0" }]),
    ).resolves.toBeUndefined();
    expect(upsert).toHaveBeenCalledWith(
      [expect.objectContaining({ id: "m1", user_id: "u1" })],
      { onConflict: "id" },
    );
    expect(removal.eq).toHaveBeenCalledWith("user_id", "u1");
    expect(removal.in).toHaveBeenCalledWith("id", ["m0"]);
  });

  it("does not delete anything when the list only grows", async () => {
    const removal = deleteChain({ error: null });
    const upsert = vi.fn(async () => ({ error: null }));
    mocks.client = {
      from: vi.fn(() => ({
        upsert,
        delete: vi.fn(() => removal),
      })),
    };

    await expect(saveCloudMovies("u1", [movie])).resolves.toBeUndefined();
    expect(removal.in).not.toHaveBeenCalled();
  });

  it("deletes all previous movies when the list is empty", async () => {
    const removal = deleteChain({ error: null });
    const upsert = vi.fn(async () => ({ error: null }));
    mocks.client = {
      from: vi.fn(() => ({
        upsert,
        delete: vi.fn(() => removal),
      })),
    };

    await expect(saveCloudMovies("u1", [], [movie])).resolves.toBeUndefined();
    expect(upsert).not.toHaveBeenCalled();
    expect(removal.in).toHaveBeenCalledWith("id", ["m1"]);
  });

  it("throws when the upsert fails", async () => {
    const removal = deleteChain({ error: null });
    mocks.client = {
      from: vi.fn(() => ({
        upsert: vi.fn(async () => ({ error: { message: "upsert failed" } })),
        delete: vi.fn(() => removal),
      })),
    };

    await expect(saveCloudMovies("u1", [movie])).rejects.toThrow(
      "upsert failed",
    );
  });

  it("throws when the delete fails", async () => {
    const removal = deleteChain({ error: { message: "delete failed" } });
    mocks.client = {
      from: vi.fn(() => ({
        upsert: vi.fn(async () => ({ error: null })),
        delete: vi.fn(() => removal),
      })),
    };

    await expect(
      saveCloudMovies("u1", [movie], [{ ...movie, id: "m0" }]),
    ).rejects.toThrow("delete failed");
  });
});
