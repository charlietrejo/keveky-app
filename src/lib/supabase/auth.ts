import type { User } from "@supabase/supabase-js";
import { AuthError } from "@/lib/storage/local";
import { getSupabaseClient } from "@/lib/supabase/client";
import { mapProfile, type ProfileRow } from "@/lib/supabase/mappers";
import type { UserProfile } from "@/lib/types";

interface ErrorLike {
  code?: string;
  message?: string;
}

function mapAuthError(error: ErrorLike): AuthError {
  const message = (error.message ?? "").toLowerCase();
  if (
    error.code === "invalid_credentials" ||
    message.includes("invalid login credentials")
  ) {
    return new AuthError("invalidCredentials", error.message);
  }
  if (
    error.code === "user_already_exists" ||
    error.code === "email_exists" ||
    message.includes("already registered") ||
    message.includes("already been registered")
  ) {
    return new AuthError("emailTaken", error.message);
  }
  if (error.code === "weak_password" || message.includes("password should be")) {
    return new AuthError("weakPassword", error.message);
  }
  if (
    error.code === "otp_expired" ||
    message.includes("token has expired") ||
    message.includes("invalid token")
  ) {
    return new AuthError("invalidCode", error.message);
  }
  if (error.code === "23505" || message.includes("duplicate key")) {
    return new AuthError("usernameTaken", error.message);
  }
  return new AuthError("unknown", error.message);
}

export async function loadCloudProfile(user: User): Promise<UserProfile> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("profiles")
    .select("id, username, avatar_url, language, theme, created_at")
    .eq("id", user.id)
    .maybeSingle<ProfileRow>();

  if (error) throw mapAuthError(error);
  if (!data) {
    throw new AuthError("userNotFound", "profile_missing");
  }
  return mapProfile(user, data);
}

export async function cloudSignUp(input: {
  email: string;
  password: string;
  username: string;
}): Promise<UserProfile> {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { username: input.username } },
  });
  if (error) throw mapAuthError(error);
  if (!data.user) throw new AuthError("unknown", "signup_failed");
  if (!data.session) {
    throw new AuthError("unknown", "email_confirmation_required");
  }
  return loadCloudProfile(data.user);
}

export async function cloudSignIn(
  email: string,
  password: string,
): Promise<UserProfile> {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw mapAuthError(error);
  if (!data.user) throw new AuthError("invalidCredentials");
  return loadCloudProfile(data.user);
}

export async function cloudSessionProfile(): Promise<UserProfile | null> {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.getSession();
  if (error) throw mapAuthError(error);
  if (!data.session?.user) return null;
  return loadCloudProfile(data.session.user);
}

export async function cloudSignOut(): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.auth.signOut();
  if (error) throw mapAuthError(error);
}

export async function cloudUpdateProfile(
  profile: UserProfile,
  patch: Partial<
    Pick<UserProfile, "username" | "avatarUrl" | "language" | "theme">
  >,
): Promise<UserProfile> {
  const row: Partial<ProfileRow> = {};
  if (patch.username !== undefined) row.username = patch.username;
  if (patch.avatarUrl !== undefined) row.avatar_url = patch.avatarUrl;
  if (patch.language !== undefined) row.language = patch.language;
  if (patch.theme !== undefined) row.theme = patch.theme;

  if (Object.keys(row).length === 0) return profile;

  const client = getSupabaseClient();
  const { data, error } = await client
    .from("profiles")
    .update(row)
    .eq("id", profile.id)
    .select("id, username, avatar_url, language, theme, created_at")
    .single<ProfileRow>();

  if (error) throw mapAuthError(error);
  return mapProfile(
    { id: profile.id, email: profile.email, created_at: profile.createdAt },
    data,
  );
}

export async function cloudChangePassword(
  profile: UserProfile,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const client = getSupabaseClient();
  const { error: verifyError } = await client.auth.signInWithPassword({
    email: profile.email,
    password: currentPassword,
  });
  if (verifyError) {
    throw new AuthError("wrongPassword", verifyError.message);
  }
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw mapAuthError(error);
}

export async function cloudRequestReset(email: string): Promise<void> {
  const client = getSupabaseClient();
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/restablecer`,
  });
  if (error) throw mapAuthError(error);
}

export async function updateRecoveredPassword(password: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.auth.updateUser({ password });
  if (error) throw mapAuthError(error);
}

export async function cloudDeleteAccount(): Promise<void> {
  const client = getSupabaseClient();
  const { data } = await client.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new AuthError("userNotFound");

  const response = await fetch("/api/account/delete", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new AuthError("unknown", "delete_failed");
  }
  // The auth user no longer exists, so signing out is only local cleanup.
  await client.auth.signOut({ scope: "local" }).catch(() => {});
}
