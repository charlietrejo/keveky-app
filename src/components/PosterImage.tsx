import Image from "next/image";
import { Film } from "lucide-react";

const TMDB_IMAGE_HOST = "https://image.tmdb.org/";

export function isTmdbImage(src: string | null): src is string {
  return Boolean(src && src.startsWith(TMDB_IMAGE_HOST));
}

interface PosterImageProps {
  src: string | null;
  alt: string;
  priority?: boolean;
  sizes?: string;
}

export function PosterImage({
  src,
  alt,
  priority = false,
  sizes = "(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 180px",
}: PosterImageProps) {
  if (!src) {
    return (
      <div className="poster-placeholder">
        <Film size={26} strokeWidth={1.4} aria-hidden />
        <span className="visually-hidden">{alt}</span>
      </div>
    );
  }

  if (src.startsWith(TMDB_IMAGE_HOST)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    );
  }

  return (
    // Imported lists can point at arbitrary hosts, so they skip the optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} />
  );
}
