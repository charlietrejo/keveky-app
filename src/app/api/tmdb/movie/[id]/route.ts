import { NextResponse } from "next/server";
import { getMovie } from "@/lib/tmdb";
import type { Locale } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const externalId = Number.parseInt(id, 10);
  const { searchParams } = new URL(request.url);
  const language: Locale = searchParams.get("language") === "en" ? "en" : "es";

  if (!Number.isFinite(externalId) || externalId <= 0) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }

  try {
    const movie = await getMovie(externalId, language);
    return NextResponse.json(
      { movie },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      },
    );
  } catch (error) {
    console.error("TMDB detail failed", error);
    return NextResponse.json({ error: "tmdb_unavailable" }, { status: 502 });
  }
}
