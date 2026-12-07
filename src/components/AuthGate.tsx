"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useI18n } from "@/i18n";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const { t } = useI18n();
  const router = useRouter();

  useEffect(() => {
    if (ready && user) router.replace("/por-ver");
  }, [ready, user, router]);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center gap-3 bg-canvas text-meta">
        <Loader2 size={20} className="animate-spin text-green" aria-hidden />
        <span>{t("common.loading")}</span>
      </div>
    );
  }

  if (user) return null;
  return <>{children}</>;
}
