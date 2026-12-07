"use client";

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { Download, Share, Smartphone } from "lucide-react";
import { useI18n } from "@/i18n";
import { Sheet } from "@/components/Sheet";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeDisplayMode(onChange: () => void) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getInstalledSnapshot(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function getServerInstalledSnapshot(): boolean {
  return false;
}

export function useInstalled(): boolean {
  return useSyncExternalStore(
    subscribeDisplayMode,
    getInstalledSnapshot,
    getServerInstalledSnapshot,
  );
}

function useInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    setDeferred(null);
    return choice.outcome === "accepted";
  }, [deferred]);

  return { canPrompt: Boolean(deferred), promptInstall };
}

export function InstallGuide({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useI18n();

  const steps = [
    {
      title: t("install.iosTitle"),
      icon: Share,
      items: [t("install.ios1"), t("install.ios2"), t("install.ios3")],
    },
    {
      title: t("install.androidTitle"),
      icon: Smartphone,
      items: [t("install.android1"), t("install.android2"), t("install.android3")],
    },
    {
      title: t("install.desktopTitle"),
      icon: Download,
      items: [t("install.desktop1"), t("install.desktop2")],
    },
  ];

  return (
    <Sheet open={open} onClose={onClose} title={t("install.guideTitle")}>
      <p className="text-copy leading-relaxed text-body">{t("install.body")}</p>
      <div className="mt-5 space-y-5">
        {steps.map(({ title, icon: Icon, items }) => (
          <section key={title}>
            <h3 className="section-label">
              <Icon size={16} className="text-green" aria-hidden />
              {title}
            </h3>
            <ol className="mt-2 space-y-2">
              {items.map((item, index) => (
                <li key={item} className="flex gap-2 text-copy text-body">
                  <span
                    aria-hidden
                    className="mt-px flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border border-divider text-caption font-bold text-strong"
                  >
                    {index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </Sheet>
  );
}

export function InstallButton({
  className = "btn btn-ghost",
  label,
}: {
  className?: string;
  label?: string;
}) {
  const { t } = useI18n();
  const installed = useInstalled();
  const { canPrompt, promptInstall } = useInstallPrompt();
  const [open, setOpen] = useState(false);

  if (installed) return null;

  const onClick = async () => {
    if (canPrompt) {
      const accepted = await promptInstall();
      if (accepted) return;
    }
    setOpen(true);
  };

  return (
    <>
      <button type="button" className={className} onClick={onClick}>
        <Download size={16} aria-hidden />
        {label ?? t("install.cta")}
      </button>
      <InstallGuide open={open} onClose={() => setOpen(false)} />
    </>
  );
}
