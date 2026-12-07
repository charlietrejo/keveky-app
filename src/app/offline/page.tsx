"use client";

import Link from "next/link";
import { WifiOff } from "lucide-react";
import { useI18n } from "@/i18n";

export default function OfflinePage() {
  const { t } = useI18n();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-inset text-meta">
        <WifiOff size={26} strokeWidth={1.5} aria-hidden />
      </span>
      <h1 className="hero-display">{t("offline.title")}</h1>
      <p className="mt-3 max-w-sm text-copy leading-relaxed text-body">
        {t("offline.body")}
      </p>
      <Link href="/por-ver" className="btn btn-primary mt-6">
        {t("nav.pending")}
      </Link>
    </main>
  );
}
