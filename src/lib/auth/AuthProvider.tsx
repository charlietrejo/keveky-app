"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useI18n } from "@/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { fileToAvatarDataUrl } from "@/lib/image";
import { cloudEnabled, getSupabaseClient } from "@/lib/supabase/client";
import {
  cloudChangePassword,
  cloudDeleteAccount,
  cloudRequestReset,
  cloudSessionProfile,
  cloudSignIn,
  cloudSignOut,
  cloudSignUp,
  cloudUpdateProfile,
  updateRecoveredPassword,
} from "@/lib/supabase/auth";
import { removeCloudAvatar, uploadCloudAvatar } from "@/lib/supabase/storage";
import {
  AuthError,
  localChangePassword,
  localDeleteAccount,
  localGetSession,
  localRequestReset,
  localResetPassword,
  localSignIn,
  localSignOut,
  localSignUp,
  localUpdateProfile,
} from "@/lib/storage/local";
import type { ThemePreference, UserProfile } from "@/lib/types";

interface AuthValue {
  user: UserProfile | null;
  ready: boolean;
  demoMode: boolean;
  cloudMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: {
    email: string;
    password: string;
    username: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (
    patch: Partial<
      Pick<UserProfile, "username" | "avatarUrl" | "language" | "theme">
    >,
  ) => Promise<void>;
  updateAvatar: (file: File) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  requestReset: (email: string) => Promise<{ code: string } | null>;
  resetPassword: (
    email: string,
    code: string,
    newPassword: string,
  ) => Promise<void>;
  recoverPassword: (newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(false);
  const { setLocale } = useI18n();
  const { setTheme } = useTheme();

  const demoMode = !cloudEnabled;
  const cloudMode = cloudEnabled;

  const applyPreferences = useCallback(
    (profile: UserProfile) => {
      setLocale(profile.language);
      setTheme(profile.theme as ThemePreference);
    },
    [setLocale, setTheme],
  );

  useEffect(() => {
    let active = true;

    const restore = async () => {
      if (cloudMode) {
        try {
          const profile = await cloudSessionProfile();
          if (active && profile) {
            setUser(profile);
            applyPreferences(profile);
          }
        } catch {
          // A missing profile or an expired session simply starts signed out.
        }
      } else {
        const session = localGetSession();
        if (active && session) {
          setUser(session);
          applyPreferences(session);
        }
      }
      if (active) setReady(true);
    };

    void restore();
    return () => {
      active = false;
    };
  }, [applyPreferences, cloudMode]);

  useEffect(() => {
    if (!cloudMode) return;
    const client = getSupabaseClient();
    const { data } = client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") setUser(null);
    });
    return () => data.subscription.unsubscribe();
  }, [cloudMode]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const profile = cloudMode
        ? await cloudSignIn(email, password)
        : await localSignIn(email, password);
      setUser(profile);
      applyPreferences(profile);
    },
    [applyPreferences, cloudMode],
  );

  const signUp = useCallback(
    async (input: { email: string; password: string; username: string }) => {
      const profile = cloudMode
        ? await cloudSignUp(input)
        : await localSignUp(input);
      setUser(profile);
      applyPreferences(profile);
    },
    [applyPreferences, cloudMode],
  );

  const signOut = useCallback(async () => {
    if (cloudMode) await cloudSignOut();
    else localSignOut();
    setUser(null);
  }, [cloudMode]);

  const updateProfile = useCallback(
    async (
      patch: Partial<
        Pick<UserProfile, "username" | "avatarUrl" | "language" | "theme">
      >,
    ) => {
      if (!user) return;

      if (cloudMode) {
        if (patch.avatarUrl === null) {
          void removeCloudAvatar(user.id).catch(() => {});
        }
        const updated = await cloudUpdateProfile(user, patch);
        setUser(updated);
      } else {
        const updated = localUpdateProfile(user.id, patch);
        setUser(updated);
      }

      if (patch.language) setLocale(patch.language);
      if (patch.theme) setTheme(patch.theme);
    },
    [user, cloudMode, setLocale, setTheme],
  );

  const updateAvatar = useCallback(
    async (file: File) => {
      if (!user) throw new AuthError("userNotFound");
      const dataUrl = await fileToAvatarDataUrl(file);

      if (cloudMode) {
        const avatarUrl = await uploadCloudAvatar(user.id, dataUrl);
        const updated = await cloudUpdateProfile(user, { avatarUrl });
        setUser(updated);
      } else {
        const updated = localUpdateProfile(user.id, { avatarUrl: dataUrl });
        setUser(updated);
      }
    },
    [user, cloudMode],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!user) throw new AuthError("userNotFound");
      if (cloudMode) {
        await cloudChangePassword(user, currentPassword, newPassword);
      } else {
        await localChangePassword(user.id, currentPassword, newPassword);
      }
    },
    [user, cloudMode],
  );

  const requestReset = useCallback(
    async (email: string) => {
      if (cloudMode) {
        await cloudRequestReset(email);
        return null;
      }
      return localRequestReset(email);
    },
    [cloudMode],
  );

  const resetPassword = useCallback(
    async (email: string, code: string, newPassword: string) => {
      if (cloudMode) {
        throw new AuthError("invalidCode", "use_recovery_link");
      }
      await localResetPassword(email, code, newPassword);
    },
    [cloudMode],
  );

  const recoverPassword = useCallback(
    async (newPassword: string) => {
      if (!cloudMode) throw new AuthError("unknown", "cloud_disabled");
      await updateRecoveredPassword(newPassword);
      await cloudSignOut();
      setUser(null);
    },
    [cloudMode],
  );

  const deleteAccount = useCallback(async () => {
    if (!user) return;
    if (cloudMode) {
      await cloudDeleteAccount();
    } else {
      localDeleteAccount(user.id);
    }
    setUser(null);
  }, [user, cloudMode]);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready,
      demoMode,
      cloudMode,
      signIn,
      signUp,
      signOut,
      updateProfile,
      updateAvatar,
      changePassword,
      requestReset,
      resetPassword,
      recoverPassword,
      deleteAccount,
    }),
    [
      user,
      ready,
      demoMode,
      cloudMode,
      signIn,
      signUp,
      signOut,
      updateProfile,
      updateAvatar,
      changePassword,
      requestReset,
      resetPassword,
      recoverPassword,
      deleteAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
