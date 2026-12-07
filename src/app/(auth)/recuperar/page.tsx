"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth/AuthProvider";
import { FormError, SubmitButton, TextField } from "@/components/TextField";

type Step = "email" | "sent" | "code" | "done";

export default function ResetPage() {
  const { t } = useI18n();
  const { requestReset, resetPassword, demoMode } = useAuth();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await requestReset(email);
      if (!demoMode) {
        setStep("sent");
        return;
      }
      if (!result) {
        setError(t("auth.emailNotFound"));
        return;
      }
      setDemoCode(result.code);
      setStep("code");
    } catch {
      setError(t("errors.generic"));
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await resetPassword(email, code, password);
      setStep("done");
    } catch {
      setError(t("auth.resetSent"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <Link
        href="/entrar"
        className="mb-5 inline-flex items-center gap-2 text-small text-meta hover:text-heading"
      >
        <ArrowLeft size={14} aria-hidden />
        {t("auth.backToSignIn")}
      </Link>

      <div className="panel">
        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-inset text-green">
          {step === "done" || step === "sent" ? (
            <MailCheck size={20} aria-hidden />
          ) : (
            <KeyRound size={20} aria-hidden />
          )}
        </span>

        {step === "email" && (
          <>
            <h1 className="section-title text-title-lg">{t("auth.resetTitle")}</h1>
            <p className="mt-1 text-copy text-body">{t("auth.resetSubtitle")}</p>
            <form className="mt-6 space-y-4" onSubmit={sendCode} noValidate>
              <TextField
                label={t("auth.email")}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <FormError message={error} />
              <SubmitButton loading={loading}>{t("auth.continue")}</SubmitButton>
            </form>
          </>
        )}

        {step === "sent" && (
          <>
            <h1 className="section-title text-title-lg">{t("auth.checkEmail")}</h1>
            <p className="mt-1 text-copy text-body">
              {t("auth.resetLinkSent")}
            </p>
            <p className="mt-2 text-small leading-relaxed text-meta">
              {t("auth.resetLinkHint")}
            </p>
            <Link href="/entrar" className="btn btn-secondary mt-6">
              {t("auth.backToSignIn")}
            </Link>
          </>
        )}

        {step === "code" && (
          <>
            <h1 className="section-title text-title-lg">{t("auth.resetTitle")}</h1>
            <p className="mt-1 text-copy text-body">{t("auth.resetSent")}</p>

            {demoCode && (
              <div className="mt-4 rounded-control border border-green/40 bg-green/10 px-3 py-2">
                <p className="text-micro text-strong">{t("auth.resetDemoCode")}</p>
                <p className="mt-1 font-mono text-title font-bold tracking-mono text-green">
                  {demoCode}
                </p>
              </div>
            )}

            <form className="mt-5 space-y-4" onSubmit={changePassword} noValidate>
              <TextField
                label={t("auth.resetCode")}
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                maxLength={6}
                required
              />
              <TextField
                label={t("auth.newPassword")}
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                hint={t("auth.passwordHint")}
                required
              />
              <FormError message={error} />
              <SubmitButton loading={loading}>{t("auth.resetPassword")}</SubmitButton>
            </form>
          </>
        )}

        {step === "done" && (
          <>
            <h1 className="section-title text-title-lg">{t("auth.resetDone")}</h1>
            <Link href="/entrar" className="btn btn-primary mt-6">
              {t("auth.backToSignIn")}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
