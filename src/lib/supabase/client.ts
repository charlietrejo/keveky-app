import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Cloud mode is opt-in so the local demo keeps working without a network.
 * Both the project URL and the public key are required.
 */
export const cloudEnabled =
  process.env.NEXT_PUBLIC_DATA_MODE === "cloud" &&
  Boolean(url && publishableKey);

let browserClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!url || !publishableKey) {
    throw new Error("supabase_not_configured");
  }
  if (!browserClient) {
    browserClient = createClient(url, publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return browserClient;
}
