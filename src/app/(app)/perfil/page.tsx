"use client";

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Download,
  Globe2,
  LogOut,
  Monitor,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useMovies } from "@/lib/movies/MoviesProvider";
import { countByStatus } from "@/lib/domain/movies";
import { isValidUsername, isValidPassword } from "@/lib/domain/auth";
import { AuthError } from "@/lib/storage/local";
import { ImageError } from "@/lib/image";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { Avatar } from "@/components/Avatar";
import { InstallButton } from "@/components/InstallGuide";
import { Sheet } from "@/components/Sheet";
import { TextField } from "@/components/TextField";
import { useToast } from "@/lib/ui/ToastProvider";
import type { TranslationKey } from "@/i18n/es";
import type { ThemePreference } from "@/lib/types";

const THEMES: { value: ThemePreference; labelKey: "profile.themeSystem" | "profile.themeLight" | "profile.themeDark"; icon: typeof Sun }[] = [
  { value: "system", labelKey: "profile.themeSystem", icon: Monitor },
  { value: "light", labelKey: "profile.themeLight", icon: Sun },
  { value: "dark", labelKey: "profile.themeDark", icon: Moon },
];

export default function ProfilePage() {
  const { t, locale } = useI18n();
  const {
    user,
    demoMode,
    updateProfile,
    updateAvatar,
    changePassword,
    signOut,
    deleteAccount,
  } = useAuth();
  const { movies, exportMovies, importMovies } = useMovies();
  const { show } = useToast();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const [username, setUsername] = useState(user?.username ?? "");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordBusy, setPasswordBusy] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteWord, setDeleteWord] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);

  const stats = useMemo(() => countByStatus(movies), [movies]);
  const expectedDeleteWord = t("profile.deleteWord");

  if (!user) return null;

  const usernameDirty = username.trim() !== user.username;

  const saveUsername = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = username.trim();
    if (!isValidUsername(trimmed)) {
      setUsernameError(t("validation.usernameInvalid"));
      return;
    }
    try {
      await updateProfile({ username: trimmed });
      setUsernameError(null);
      show(t("profile.usernameUpdated"));
    } catch (error) {
      if (error instanceof AuthError && error.code === "usernameTaken") {
        setUsernameError(t("validation.usernameTaken"));
      } else {
        setUsernameError(t("errors.generic"));
      }
    }
  };

  const onAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setAvatarBusy(true);
    try {
      await updateAvatar(file);
      show(t("profile.saved"));
    } catch (error) {
      if (error instanceof ImageError) {
        const key: TranslationKey =
          error.code === "tooLarge"
            ? "profile.avatarTooLarge"
            : error.code === "decode"
              ? "profile.avatarDecode"
              : "profile.avatarInvalid";
        show(t(key), "error");
      } else {
        show(t("errors.generic"), "error");
      }
    } finally {
      setAvatarBusy(false);
    }
  };

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    if (!isValidPassword(newPassword)) {
      setPasswordError(t("validation.passwordShort"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t("validation.passwordMismatch"));
      return;
    }
    setPasswordBusy(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      show(t("profile.passwordChanged"));
    } catch (error) {
      if (error instanceof AuthError && error.code === "wrongPassword") {
        setPasswordError(t("profile.wrongPassword"));
      } else {
        setPasswordError(t("errors.generic"));
      }
    } finally {
      setPasswordBusy(false);
    }
  };

  const onImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const text = await file.text();
    importMovies(text);
  };

  return (
    <div>
      <PageHeader
        eyebrow={t("common.appName")}
        title={t("profile.title")}
        subtitle={t("profile.subtitle")}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-start">
        <div className="space-y-6">
          <section className="panel">
            <div className="flex items-center gap-4">
              <Avatar url={user.avatarUrl} name={user.username} size={72} />
              <div className="min-w-0">
                <h2 className="font-serif text-title-lg font-bold leading-tight text-heading">
                  {user.username}
                </h2>
                <p className="truncate text-small text-meta">{user.email}</p>
                <p className="mt-1 text-micro text-meta">
                  {t("auth.memberSince", {
                    date: formatDate(user.createdAt, locale),
                  })}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="visually-hidden"
                aria-label={t("profile.changeAvatar")}
                tabIndex={-1}
                onChange={onAvatarChange}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fileRef.current?.click()}
                disabled={avatarBusy}
              >
                <Upload size={15} aria-hidden />
                {t("profile.changeAvatar")}
              </button>
              {user.avatarUrl && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    void updateProfile({ avatarUrl: null })
                      .then(() => show(t("profile.saved")))
                      .catch(() => show(t("errors.generic"), "error"));
                  }}
                >
                  <Trash2 size={15} aria-hidden />
                  {t("profile.removeAvatar")}
                </button>
              )}
            </div>

            <div className="mt-5 grid grid-cols-3 divide-x divide-divider rounded-control border border-divider">
              {[
                {
                  value: stats.pending,
                  label:
                    stats.pending === 1
                      ? t("profile.pendingCountOne")
                      : t("profile.pendingCount", { count: stats.pending }),
                },
                {
                  value: stats.watched,
                  label:
                    stats.watched === 1
                      ? t("profile.watchedCountOne")
                      : t("profile.watchedCount", { count: stats.watched }),
                },
                {
                  value: movies.length,
                  label:
                    movies.length === 1
                      ? t("profile.moviesCountOne")
                      : t("profile.moviesCount", { count: movies.length }),
                },
              ].map((stat, index) => (
                <div key={index} className="px-2 py-3 text-center">
                  <p className="font-serif text-title font-bold leading-none text-heading">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-caption text-meta">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2 className="section-label">
              <UserRound size={16} className="text-green" aria-hidden />
              {t("profile.accountTitle")}
            </h2>
            <form className="mt-4 space-y-3" onSubmit={saveUsername}>
              <TextField
                label={t("profile.username")}
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setUsernameError(null);
                }}
                error={usernameError ?? undefined}
                hint={t("auth.usernameHint")}
                maxLength={20}
              />
              <TextField
                label={t("profile.email")}
                value={user.email}
                readOnly
                className="opacity-70"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn btn-secondary"
                  disabled={!usernameDirty}
                >
                  {t("common.save")}
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <h2 className="section-label">
              <ShieldCheck size={16} className="text-green" aria-hidden />
              {t("profile.securityTitle")}
            </h2>
            <form className="mt-4 space-y-3" onSubmit={savePassword}>
              <TextField
                label={t("profile.currentPassword")}
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
              <TextField
                label={t("profile.newPassword")}
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                hint={t("auth.passwordHint")}
                required
              />
              <TextField
                label={t("profile.confirmNewPassword")}
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                error={passwordError ?? undefined}
                required
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn btn-secondary"
                  disabled={passwordBusy}
                >
                  {t("profile.changePassword")}
                </button>
              </div>
            </form>
          </section>
        </div>

        <div className="space-y-6">
          <section className="panel">
            <h2 className="section-label">
              <Globe2 size={16} className="text-green" aria-hidden />
              {t("profile.language")}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(["es", "en"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`flex min-h-11 items-center justify-between rounded-control border px-3 text-copy font-bold transition-colors ${
                    user.language === value
                      ? "border-green bg-green/10 text-heading"
                      : "border-divider text-strong hover:border-low"
                  }`}
                  onClick={() => {
                    void updateProfile({ language: value })
                      .then(() => show(t("profile.saved")))
                      .catch(() => show(t("errors.generic"), "error"));
                  }}
                >
                  {value === "es" ? t("profile.spanish") : t("profile.english")}
                  {user.language === value && (
                    <Check size={15} className="text-green" aria-hidden />
                  )}
                </button>
              ))}
            </div>
            <p className="mt-2 text-micro text-meta">{t("profile.languageHint")}</p>
          </section>

          <section className="panel">
            <h2 className="section-label">
              <Palette size={16} className="text-green" aria-hidden />
              {t("profile.theme")}
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {THEMES.map(({ value, labelKey, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  className={`flex min-h-11 items-center gap-2 rounded-control border px-3 text-small font-bold transition-colors ${
                    user.theme === value
                      ? "border-green bg-green/10 text-heading"
                      : "border-divider text-strong hover:border-low"
                  }`}
                  onClick={() => {
                    void updateProfile({ theme: value })
                      .then(() => show(t("profile.saved")))
                      .catch(() => show(t("errors.generic"), "error"));
                  }}
                >
                  <Icon size={15} aria-hidden />
                  {t(labelKey)}
                </button>
              ))}
            </div>
            <p className="mt-2 text-micro text-meta">{t("profile.themeHint")}</p>
          </section>

          <section className="panel">
            <h2 className="section-label">
              <Download size={16} className="text-green" aria-hidden />
              {t("profile.dataTitle")}
            </h2>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                className="btn btn-secondary btn-block justify-between"
                onClick={exportMovies}
              >
                {t("profile.exportData")}
                <Download size={15} aria-hidden />
              </button>
              <p className="text-micro text-meta">{t("profile.exportHint")}</p>

              <input
                ref={importRef}
                type="file"
                accept="application/json,.json"
                className="visually-hidden"
                aria-label={t("profile.importData")}
                tabIndex={-1}
                onChange={onImport}
              />
              <button
                type="button"
                className="btn btn-secondary btn-block justify-between"
                onClick={() => importRef.current?.click()}
              >
                {t("profile.importData")}
                <Upload size={15} aria-hidden />
              </button>
              <p className="text-micro text-meta">{t("profile.importHint")}</p>
            </div>
          </section>

          <section className="panel">
            <h2 className="section-label">
              {t("profile.installTitle")}
            </h2>
            <p className="mt-2 text-small text-body">{t("profile.installHint")}</p>
            <div className="mt-3">
              <InstallButton className="btn btn-secondary" />
            </div>
          </section>

          {demoMode && (
            <div className="panel-flat">
              <p className="label-caps mb-1 text-green">{t("auth.demoModeTitle")}</p>
              <p className="text-small leading-relaxed text-body">
                {t("auth.demoModeBody")}
              </p>
            </div>
          )}

          <section className="space-y-3">
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => {
                void signOut().finally(() => router.replace("/bienvenida"));
              }}
            >
              <LogOut size={16} aria-hidden />
              {t("profile.signOut")}
            </button>

            <div className="panel-flat border-danger/30">
              <h2 className="section-label text-danger">
                {t("profile.deleteTitle")}
              </h2>
              <p className="mt-2 text-small leading-relaxed text-body">
                {t("profile.deleteBody")}
              </p>
              <button
                type="button"
                className="btn btn-danger mt-4"
                onClick={() => {
                  setDeleteWord("");
                  setDeleteOpen(true);
                }}
              >
                <Trash2 size={16} aria-hidden />
                {t("profile.deleteCta")}
              </button>
            </div>
          </section>
        </div>
      </div>

      <Sheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t("profile.deleteTitle")}
      >
        <p className="text-copy leading-relaxed text-body">{t("profile.deleteBody")}</p>
        <div className="mt-4">
          <TextField
            label={t("profile.deleteConfirmLabel")}
            value={deleteWord}
            onChange={(event) => setDeleteWord(event.target.value)}
            autoComplete="off"
          />
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setDeleteOpen(false)}
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={deleteWord !== expectedDeleteWord || deleteBusy}
            onClick={async () => {
              setDeleteBusy(true);
              try {
                await deleteAccount();
                router.replace("/bienvenida");
              } catch {
                show(t("errors.generic"), "error");
                setDeleteBusy(false);
              }
            }}
          >
            <Trash2 size={16} aria-hidden />
            {t("profile.deleteCta")}
          </button>
        </div>
      </Sheet>
    </div>
  );
}
