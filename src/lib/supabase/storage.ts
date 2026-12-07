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
  const path = avatarPath(userId);
  const { error } = await client.storage.from(BUCKET).upload(path, blob, {
    upsert: true,
    contentType: "image/webp",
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
