"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth/AuthProvider";
import { FormError, SubmitButton, TextField } from "@/components/TextField";

export default function SignInPage() {
  const { t } = useI18n();
  const { signIn, demoMode } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signIn(email, password);
      router.replace("/por-ver");
    } catch {
      setError(t("auth.invalidCredentials"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <Link
        href="/bienvenida"
        className="mb-5 inline-flex items-center gap-2 text-small text-meta hover:text-heading"
      >
        <ArrowLeft size={14} aria-hidden />
        {t("common.back")}
      </Link>

      <div className="panel">
        <h1 className="section-title text-display-sm">{t("auth.signInTitle")}</h1>
        <p className="mt-1 text-copy text-body">{t("auth.signInSubtitle")}</p>

        <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
          <TextField
            label={t("auth.email")}
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextField
            label={t("auth.password")}
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <FormError message={error} />

          <SubmitButton loading={loading}>{t("auth.signIn")}</SubmitButton>
        </form>

        <div className="mt-4 text-small">
          <Link href="/recuperar">{t("auth.forgotPassword")}</Link>
        </div>
      </div>

      <p className="mt-5 text-center text-copy text-body">
        {t("auth.noAccount")}{" "}
        <Link href="/crear-cuenta" className="font-bold">
          {t("auth.createAccount")}
        </Link>
      </p>

      {demoMode && (
        <p className="mt-4 text-center text-micro leading-relaxed text-meta">
          {t("auth.demoModeBody")}
        </p>
      )}
    </div>
  );
}
