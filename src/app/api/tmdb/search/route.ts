import { NextResponse } from "next/server";
import { searchMovies } from "@/lib/tmdb";
import type { Locale } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();
  const language: Locale = searchParams.get("language") === "en" ? "en" : "es";

  if (query.length < 2) {
    return NextResponse.json(
      { error: "query_too_short" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const results = await searchMovies(query.slice(0, 120), language);
    return NextResponse.json(
      { results },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (error) {
    console.error("TMDB search failed", error);
    return NextResponse.json(
      { error: "tmdb_unavailable" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
