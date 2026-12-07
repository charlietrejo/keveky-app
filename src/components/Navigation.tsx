"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, CheckCircle2, Search, Sparkles, UserRound } from "lucide-react";
import { useI18n } from "@/i18n";

const ITEMS = [
  { href: "/por-ver", key: "nav.pending", icon: Bookmark },
  { href: "/vistas", key: "nav.watched", icon: CheckCircle2 },
  { href: "/buscar", key: "nav.search", icon: Search },
  { href: "/perfil", key: "nav.profile", icon: UserRound },
] as const;

// Profile is reached from the avatar in the top bar, so the mobile rail keeps
// three destinations plus the Surprise action.
const BOTTOM_ITEMS = ITEMS.filter((item) => item.href !== "/perfil");

export function BottomNav({ onSurprise }: { onSurprise: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav className="bottom-nav md:hidden" aria-label="Principal">
      {BOTTOM_ITEMS.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden />
            <span>{t(item.key)}</span>
          </Link>
        );
      })}
      <button type="button" className="nav-surprise" onClick={onSurprise}>
        <span className="nav-surprise-circle">
          <Sparkles size={20} strokeWidth={1.75} aria-hidden />
        </span>
        <span>{t("pending.surprise")}</span>
      </button>
    </nav>
  );
}

export function TopNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav className="hidden items-center gap-8 md:flex" aria-label="Principal">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="nav-link"
          aria-current={pathname === item.href ? "page" : undefined}
        >
          {t(item.key)}
        </Link>
      ))}
    </nav>
  );
}
