import Image from "next/image";
import { fallbackAvatarUrl } from "@/lib/avatar";

interface AvatarProps {
  url: string | null;
  name: string;
  size?: number;
  className?: string;
}

export function Avatar({ url, name, size = 32, className = "" }: AvatarProps) {
  const src = url ?? fallbackAvatarUrl(name);

  return (
    <span
      className={`relative inline-flex shrink-0 overflow-hidden rounded-full border border-divider bg-poster ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-cover"
        unoptimized={src.startsWith("data:")}
      />
    </span>
  );
}
