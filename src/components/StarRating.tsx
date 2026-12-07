"use client";

import { Star } from "lucide-react";
import { useI18n } from "@/i18n";

interface StarRatingProps {
  value: number | null;
  onChange?: (value: number | null) => void;
  readOnly?: boolean;
  size?: number;
}

export function StarRating({
  value,
  onChange,
  readOnly = false,
  size = 20,
}: StarRatingProps) {
  const { t } = useI18n();
  const rating = value ?? 0;

  if (readOnly || !onChange) {
    return (
      <span
        className="stars-readonly inline-flex items-center gap-1"
        aria-label={
          value
            ? t("detail.yourRating", { rating: value })
            : t("detail.notRated")
        }
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            aria-hidden
            fill={star <= rating ? "currentColor" : "none"}
            strokeWidth={1.5}
            className={star <= rating ? "" : "opacity-35"}
          />
        ))}
      </span>
    );
  }

  return (
    <span className="stars" role="group" aria-label={t("detail.rating")}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className="star-btn"
          data-filled={star <= rating}
          aria-label={`${star} / 5`}
          aria-pressed={star <= rating}
          onClick={() => onChange(star === rating ? null : star)}
        >
          <Star
            size={size + 4}
            aria-hidden
            fill={star <= rating ? "currentColor" : "none"}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </span>
  );
}
