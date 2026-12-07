import { blobatarUri } from "blobatar/uri";

/**
 * Deterministic fallback avatar generated locally from the username.
 * The same name always yields the same face, with no network request.
 */
export function fallbackAvatarUrl(name: string): string {
  return blobatarUri(name.trim() || "keveky", { size: 128 });
}
