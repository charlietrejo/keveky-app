import Link from "next/link";

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/por-ver"
      className="wordmark"
    >
      <span>Keveky</span>
      {!compact && <span className="wordmark-app">App</span>}
    </Link>
  );
}
