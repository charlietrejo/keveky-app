"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { useI18n } from "@/i18n";
import { useAuth } from "@/lib/auth/AuthProvider";
import {
  hasErrors,
  passwordStrength,
  validateSignup,
  type FieldErrors,
} from "@/lib/domain/auth";
import { AuthError, localListUsernames } from "@/lib/storage/local";
import { FormError, SubmitButton, TextField } from "@/components/TextField";
import type { TranslationKey } from "@/i18n/es";

export default function SignUpPage() {
  const { t } = useI18n();
  const { signUp, cloudMode } = useAuth();
  const router = useRouter();
  const [values, setValues] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = useMemo(
    () => passwordStrength(values.password),
    [values.password],
  );

  const update = (field: keyof typeof values) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const messageFor = (field: keyof FieldErrors) =>
    errors[field]
      ? t(`validation.${errors[field]}` as TranslationKey)
      : undefined;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validateSignup(
      values,
      cloudMode ? [] : localListUsernames(),
    );
    setErrors(nextErrors);
    setGeneral(null);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    try {
      await signUp({
        email: values.email.trim(),
        username: values.username.trim(),
        password: values.password,
      });
      router.replace("/por-ver");
    } catch (error) {
      if (error instanceof AuthError) {
        if (error.code === "emailTaken") setErrors({ email: "emailTaken" });
        else if (error.code === "usernameTaken") setErrors({ username: "usernameTaken" });
        else setGeneral(t("errors.generic"));
      } else {
        setGeneral(t("errors.generic"));
      }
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
        <h1 className="section-title text-display-sm">{t("auth.signUpTitle")}</h1>
        <p className="mt-1 text-copy text-body">{t("auth.signUpSubtitle")}</p>

        <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
          <TextField
            label={t("auth.username")}
            name="username"
            autoComplete="username"
            value={values.username}
            onChange={(event) => update("username")(event.target.value)}
            error={messageFor("username")}
            hint={t("auth.usernameHint")}
            maxLength={20}
            required
          />
          <TextField
            label={t("auth.email")}
            type="email"
            name="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => update("email")(event.target.value)}
            error={messageFor("email")}
            required
          />
          <div>
            <TextField
              label={t("auth.password")}
              type="password"
              name="password"
              autoComplete="new-password"
              value={values.password}
              onChange={(event) => update("password")(event.target.value)}
              error={messageFor("password")}
              hint={t("auth.passwordHint")}
              required
            />
            {values.password.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1" aria-hidden>
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`h-1 flex-1 rounded-full ${
                        step <= strength
                          ? strength >= 3
                            ? "bg-green"
                            : strength === 2
                              ? "bg-like"
                              : "bg-danger"
                          : "bg-divider"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-micro text-meta">
                  {t("auth.passwordStrength")}:{" "}
                  {t(`auth.strength${strength}` as TranslationKey)}
                </p>
              </div>
            )}
          </div>
          <TextField
            label={t("auth.confirmPassword")}
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(event) => update("confirmPassword")(event.target.value)}
            error={messageFor("confirmPassword")}
            required
          />

          <FormError message={general} />

          <SubmitButton loading={loading}>{t("auth.createAccount")}</SubmitButton>
        </form>

        <p className="mt-4 flex items-start gap-2 text-micro leading-relaxed text-meta">
          <Check size={13} className="mt-1 shrink-0 text-green" aria-hidden />
          {t("auth.privacyNote")}
        </p>
      </div>

      <p className="mt-5 text-center text-copy text-body">
        {t("auth.haveAccount")}{" "}
        <Link href="/entrar" className="font-bold">
          {t("auth.signIn")}
        </Link>
      </p>
    </div>
  );
}
