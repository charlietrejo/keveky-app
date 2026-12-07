import { getSupabaseClient } from "@/lib/supabase/client";

const BUCKET = "avatars";

function avatarPath(userId: string): string {
  return `${userId}/avatar.webp`;
}

export async function uploadCloudAvatar(
  userId: string,
  dataUrl: string,
): Promise<string> {
  const client = getSupabaseClient();
  const blob = await (await fetch(dataUrl)).blob();
  // Keep the stored Content-Type in sync with the encoded bytes: Safari may
  // fall back to JPEG when WebP encoding is unavailable.
  const contentType = /^data:([^;]+);/.exec(dataUrl)?.[1] ?? "image/webp";
  const path = avatarPath(userId);
  const { error } = await client.storage.from(BUCKET).upload(path, blob, {
    upsert: true,
    contentType,
    cacheControl: "3600",
  });
  if (error) throw new Error(error.message);

  const { data } = client.storage.from(BUCKET).getPublicUrl(path);
  return `${data.publicUrl}?v=${Date.now()}`;
}

export async function removeCloudAvatar(userId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.storage.from(BUCKET).remove([avatarPath(userId)]);
  if (error) throw new Error(error.message);
}
