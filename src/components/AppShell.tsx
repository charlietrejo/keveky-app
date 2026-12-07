"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useI18n } from "@/i18n";
import { Avatar } from "@/components/Avatar";
import { Wordmark } from "@/components/Wordmark";
import { BottomNav, TopNav } from "@/components/Navigation";
import { RandomPickDialog } from "@/components/RandomPick";

function OfflineBanner() {
  const { t } = useI18n();
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (online) return null;

  return (
    <div className="border-b border-divider bg-inset">
      <div className="container-page flex items-center gap-2 py-2 text-small text-strong">
        <WifiOff size={15} className="text-meta" aria-hidden />
        <span>{t("offline.body")}</span>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const [surpriseOpen, setSurpriseOpen] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <a
        href="#main"
        className="visually-hidden focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-control focus:bg-elevated focus:px-4 focus:py-2 focus:text-heading"
      >
        {t("common.skipToContent")}
      </a>

      <header className="safe-top sticky top-0 z-30 border-b border-transparent bg-canvas/95 backdrop-blur-md">
        <div className="container-page flex h-14 items-center justify-between gap-4 md:h-18">
          <Wordmark />

          <TopNav />

          <div className="flex items-center gap-2">
            <Link
              href="/perfil"
              className="rounded-full focus-visible:outline-2"
              aria-label={t("nav.profile")}
            >
              {user ? (
                <Avatar url={user.avatarUrl} name={user.username} size={32} />
              ) : (
                <span className="block h-8 w-8 rounded-full bg-elevated" />
              )}
            </Link>
          </div>
        </div>
      </header>

      <OfflineBanner />

      <main
        id="main"
        className="container-page app-main flex-1"
      >
        {children}
      </main>

      <BottomNav onSurprise={() => setSurpriseOpen(true)} />

      {surpriseOpen && (
        <RandomPickDialog onClose={() => setSurpriseOpen(false)} />
      )}
    </div>
  );
}
