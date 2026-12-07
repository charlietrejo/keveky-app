"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useI18n } from "@/i18n";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function TextField({
  label,
  error,
  hint,
  id,
  type = "text",
  className = "",
  ...props
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const [reveal, setReveal] = useState(false);
  const { t } = useI18n();
  const isPassword = type === "password";

  return (
    <div className="field">
      <label htmlFor={inputId} className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={isPassword && reveal ? "text" : type}
          className={`input ${isPassword ? "pr-12" : ""} ${
            error ? "border-danger" : ""
          } ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? hintId : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-meta transition-colors hover:text-heading"
            onClick={() => setReveal((value) => !value)}
            aria-label={t(reveal ? "auth.hidePassword" : "auth.showPassword")}
            tabIndex={-1}
          >
            {reveal ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
          </button>
        )}
      </div>
      {error ? (
        <p id={hintId} className="field-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SubmitButton({
  loading,
  children,
  className = "btn btn-primary btn-block",
}: {
  loading: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button type="submit" className={className} disabled={loading}>
      {loading && <Loader2 size={17} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-control border border-danger/40 bg-danger/10 px-3 py-2 text-small text-danger"
    >
      {message}
    </div>
  );
}
