import { Suspense } from "react";
import { MovieDetail } from "./MovieDetail";

async function DetailLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MovieDetail id={id} />;
}

export default function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="skeleton h-96 w-full rounded-panel" aria-hidden />
      }
    >
      <DetailLoader params={params} />
    </Suspense>
  );
}
