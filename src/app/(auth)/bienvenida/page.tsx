"use client";

import Link from "next/link";
import { ArrowRight, Bookmark, CheckCircle2, Dices, Lock } from "lucide-react";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth/AuthProvider";
import { PosterCollage } from "@/components/PosterCollage";
import { InstallButton } from "@/components/InstallGuide";

const FEATURES = [
  { icon: Bookmark, key: "pending.title" },
  { icon: CheckCircle2, key: "watched.title" },
  { icon: Dices, key: "random.title" },
] as const;

export default function WelcomePage() {
  const { t } = useI18n();
  const { demoMode } = useAuth();

  return (
    <div className="grid items-center gap-12 py-4 md:grid-cols-[1.05fr_0.95fr] md:gap-10 lg:gap-16 lg:py-10">
      <section>
        <p className="label-caps mb-3">Keveky App</p>
        <h1 className="hero-display max-w-xl">
          {t("auth.welcomeTitle")}
        </h1>
        <p className="mt-4 max-w-xl text-lead leading-relaxed text-body">
          {t("auth.welcomeSubtitle")}
        </p>

        <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
          {FEATURES.map(({ icon: Icon, key }) => (
            <li
              key={key}
              className="flex items-center gap-2 text-micro font-bold uppercase tracking-caps text-strong"
            >
              <Icon size={15} className="text-green" aria-hidden />
              {t(key)}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/crear-cuenta" className="btn btn-primary">
            {t("auth.createAccount")}
            <ArrowRight size={17} aria-hidden />
          </Link>
          <Link href="/entrar" className="btn btn-ghost">
            {t("auth.signIn")}
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <InstallButton className="btn btn-ghost" />
          <p className="flex items-center gap-2 text-micro text-meta">
            <Lock size={12} aria-hidden />
            {t("auth.privacyNote")}
          </p>
        </div>

        {demoMode && (
          <div className="panel-flat mt-8 max-w-xl">
            <p className="label-caps mb-1 text-green">{t("auth.demoModeTitle")}</p>
            <p className="text-small leading-relaxed text-body">
              {t("auth.demoModeBody")}
            </p>
          </div>
        )}
      </section>

      <div className="hidden md:block">
        <PosterCollage />
      </div>
    </div>
  );
}
