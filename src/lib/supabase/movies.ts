import { getSupabaseClient } from "@/lib/supabase/client";
import { mapMovieRow, toMovieRow, type MovieRow } from "@/lib/supabase/mappers";
import type { Movie } from "@/lib/types";

export async function loadCloudMovies(userId: string): Promise<Movie[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("movies")
    .select("*")
    .eq("user_id", userId)
    .order("added_at", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as MovieRow[]).map(mapMovieRow);
}

/**
 * Persists a UI change without trusting the in-memory list as the full remote
 * state. The previous list lets us delete only what the user actually removed,
 * so a failed cloud read (which falls back to the local cache) can never wipe
 * movies that exist only on the server.
 */
export async function saveCloudMovies(
  userId: string,
  movies: Movie[],
  previous: Movie[] = [],
): Promise<void> {
  const client = getSupabaseClient();

  if (movies.length > 0) {
    const { error } = await client
      .from("movies")
      .upsert(movies.map((movie) => toMovieRow(userId, movie)), {
        onConflict: "id",
      });
    if (error) throw new Error(error.message);
  }

  const nextIds = new Set(movies.map((movie) => movie.id));
  const removed = previous
    .filter((movie) => !nextIds.has(movie.id))
    .map((movie) => movie.id);

  if (removed.length > 0) {
    const { error } = await client
      .from("movies")
      .delete()
      .eq("user_id", userId)
      .in("id", removed);
    if (error) throw new Error(error.message);
  }
}
