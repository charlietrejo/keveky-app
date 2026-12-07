"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { KeyRound, Loader2, MailCheck } from "lucide-react";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth/AuthProvider";
import { isValidPassword } from "@/lib/domain/auth";
import { getSupabaseClient } from "@/lib/supabase/client";
import { FormError, SubmitButton, TextField } from "@/components/TextField";
import { Wordmark } from "@/components/Wordmark";

type RecoveryState = "checking" | "ready" | "invalid" | "done";

export default function RecoverPage() {
  const { t } = useI18n();
  const { cloudMode, recoverPassword } = useAuth();
  const [state, setState] = useState<RecoveryState>(
    cloudMode ? "checking" : "invalid",
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!cloudMode) return;
    const client = getSupabaseClient();
    let active = true;

    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (
        active &&
        (event === "PASSWORD_RECOVERY" ||
          (event === "SIGNED_IN" && Boolean(session)))
      ) {
        setState("ready");
      }
    });

    void client.auth.getSession().then(({ data: sessionData }) => {
      if (!active) return;
      const hash = window.location.hash;
      if (
        sessionData.session &&
        (hash.includes("type=recovery") || hash.includes("access_token"))
      ) {
        setState("ready");
      }
    });

    const timer = window.setTimeout(() => {
      if (active) {
        setState((current) => (current === "checking" ? "invalid" : current));
      }
    }, 6000);

    return () => {
      active = false;
      window.clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, [cloudMode]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!isValidPassword(password)) {
      setError(t("validation.passwordShort"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("validation.passwordMismatch"));
      return;
    }

    setLoading(true);
    try {
      await recoverPassword(password);
      setState("done");
    } catch {
      setError(t("errors.generic"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="safe-top">
        <div className="container-page flex h-14 items-center md:h-18">
          <Wordmark />
        </div>
      </header>

      <main className="container-page flex flex-1 flex-col justify-center pb-16 pt-4">
        <div className="mx-auto w-full max-w-md">
          <div className="panel">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-inset text-green">
              {state === "done" ? (
                <MailCheck size={20} aria-hidden />
              ) : (
                <KeyRound size={20} aria-hidden />
              )}
            </span>

            {state === "checking" && (
              <div className="flex items-center gap-2 text-copy text-body">
                <Loader2 size={16} className="animate-spin text-green" aria-hidden />
                {t("auth.recoveryValidating")}
              </div>
            )}

            {state === "invalid" && (
              <>
                <h1 className="section-title text-title-lg">
                  {t("auth.recoveryTitle")}
                </h1>
                <p className="mt-1 text-copy text-body">
                  {t("auth.recoveryInvalid")}
                </p>
                <Link href="/recuperar" className="btn btn-secondary mt-6">
                  {t("auth.recoveryRequestNew")}
                </Link>
              </>
            )}

            {state === "ready" && (
              <>
                <h1 className="section-title text-title-lg">
                  {t("auth.recoveryTitle")}
                </h1>
                <p className="mt-1 text-copy text-body">
                  {t("auth.recoverySubtitle")}
                </p>
                <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
                  <TextField
                    label={t("auth.newPassword")}
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    hint={t("auth.passwordHint")}
                    required
                  />
                  <TextField
                    label={t("auth.confirmPassword")}
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                  />
                  <FormError message={error} />
                  <SubmitButton loading={loading}>
                    {t("auth.resetPassword")}
                  </SubmitButton>
                </form>
              </>
            )}

            {state === "done" && (
              <>
                <h1 className="section-title text-title-lg">{t("auth.resetDone")}</h1>
                <Link href="/entrar" className="btn btn-primary mt-6">
                  {t("auth.backToSignIn")}
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
