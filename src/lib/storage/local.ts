import type { Locale, Movie, ThemePreference, UserProfile } from "@/lib/types";
import { normalizeVoteAverage } from "@/lib/domain/movies";

export type AuthErrorCode =
  | "emailTaken"
  | "usernameTaken"
  | "invalidCredentials"
  | "userNotFound"
  | "wrongPassword"
  | "invalidCode"
  | "weakPassword"
  | "unknown";

export class AuthError extends Error {
  code: AuthErrorCode;

  constructor(code: AuthErrorCode, message?: string) {
    super(message ?? code);
    this.name = "AuthError";
    this.code = code;
  }
}

interface StoredUser {
  id: string;
  email: string;
  username: string;
  salt: string;
  hash: string;
  createdAt: string;
}

interface Session {
  userId: string;
  expiresAt: string;
}

interface ResetRequest {
  code: string;
  expiresAt: string;
}

const USERS_KEY = "keveky.users.v1";
const SESSION_KEY = "keveky.session.v1";
const PROFILE_PREFIX = "keveky.profile.v1.";
const MOVIES_PREFIX = "keveky.movies.v1.";
const RESET_PREFIX = "keveky.reset.v1.";
const SESSION_DAYS = 30;
const RESET_MINUTES = 15;
const PBKDF2_ITERATIONS = 120_000;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readUsers(): StoredUser[] {
  return readJson<StoredUser[]>(USERS_KEY, []);
}

function writeUsers(users: StoredUser[]): void {
  writeJson(USERS_KEY, users);
}

function bytesToHex(bytes: Uint8Array): string {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function randomHex(length = 16): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new AuthError(
      "unknown",
      "Web Crypto no está disponible. Abre la app en localhost o por HTTPS.",
    );
  }
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(saltHex) as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

function defaultProfile(user: StoredUser): UserProfile {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    avatarUrl: null,
    language: "es",
    theme: "system",
    createdAt: user.createdAt,
  };
}

function readProfile(user: StoredUser): UserProfile {
  return readJson<UserProfile>(PROFILE_PREFIX + user.id, defaultProfile(user));
}

function writeProfile(profile: UserProfile): void {
  writeJson(PROFILE_PREFIX + profile.id, profile);
}

function setSession(userId: string): void {
  const expiresAt = new Date(
    Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
  writeJson(SESSION_KEY, { userId, expiresAt } satisfies Session);
}

function clearSession(): void {
  window.localStorage.removeItem(SESSION_KEY);
}

export function localListUsernames(): string[] {
  return readUsers().map((user) => user.username);
}

export async function localSignUp(input: {
  email: string;
  password: string;
  username: string;
}): Promise<UserProfile> {
  const users = readUsers();
  const email = input.email.trim().toLowerCase();
  const username = input.username.trim();

  if (users.some((user) => user.email === email)) {
    throw new AuthError("emailTaken");
  }
  if (users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
    throw new AuthError("usernameTaken");
  }

  const salt = randomHex(16);
  const hash = await hashPassword(input.password, salt);
  const user: StoredUser = {
    id: crypto.randomUUID(),
    email,
    username,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, user]);
  writeProfile(defaultProfile(user));
  writeJson(MOVIES_PREFIX + user.id, []);
  setSession(user.id);
  return defaultProfile(user);
}

export async function localSignIn(
  email: string,
  password: string,
): Promise<UserProfile> {
  const user = readUsers().find(
    (candidate) => candidate.email === email.trim().toLowerCase(),
  );
  if (!user) throw new AuthError("invalidCredentials");

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.hash) throw new AuthError("invalidCredentials");

  setSession(user.id);
  return readProfile(user);
}

export function localSignOut(): void {
  clearSession();
}

export function localGetSession(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const session = readJson<Session | null>(SESSION_KEY, null);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    clearSession();
    return null;
  }
  const user = readUsers().find((candidate) => candidate.id === session.userId);
  return user ? readProfile(user) : null;
}

export function localUpdateProfile(
  userId: string,
  patch: Partial<Pick<UserProfile, "username" | "avatarUrl" | "language" | "theme">>,
): UserProfile {
  const users = readUsers();
  const user = users.find((candidate) => candidate.id === userId);
  if (!user) throw new AuthError("userNotFound");

  if (patch.username !== undefined) {
    const username = patch.username.trim();
    const taken = users.some(
      (candidate) =>
        candidate.id !== userId &&
        candidate.username.toLowerCase() === username.toLowerCase(),
    );
    if (taken) throw new AuthError("usernameTaken");
    user.username = username;
    writeUsers(users);
  }

  const profile = { ...readProfile(user), ...patch };
  writeProfile(profile);
  return profile;
}

export async function localChangePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const users = readUsers();
  const user = users.find((candidate) => candidate.id === userId);
  if (!user) throw new AuthError("userNotFound");

  const currentHash = await hashPassword(currentPassword, user.salt);
  if (currentHash !== user.hash) throw new AuthError("wrongPassword");

  if (newPassword.length < 8) throw new AuthError("weakPassword");
  const salt = randomHex(16);
  user.salt = salt;
  user.hash = await hashPassword(newPassword, salt);
  writeUsers(users);
}

/**
 * Local mode has no mail service. It returns the code so the UI can show it,
 * simulating the email that Supabase sends in cloud mode.
 */
export function localRequestReset(email: string): { code: string } | null {
  const user = readUsers().find(
    (candidate) => candidate.email === email.trim().toLowerCase(),
  );
  if (!user) return null;

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const reset: ResetRequest = {
    code,
    expiresAt: new Date(Date.now() + RESET_MINUTES * 60 * 1000).toISOString(),
  };
  writeJson(RESET_PREFIX + user.email, reset);
  return { code };
}

export async function localResetPassword(
  email: string,
  code: string,
  newPassword: string,
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const reset = readJson<ResetRequest | null>(RESET_PREFIX + normalized, null);
  if (!reset || reset.code !== code.trim()) throw new AuthError("invalidCode");
  if (new Date(reset.expiresAt).getTime() < Date.now()) throw new AuthError("invalidCode");
  if (newPassword.length < 8) throw new AuthError("weakPassword");

  const users = readUsers();
  const user = users.find((candidate) => candidate.email === normalized);
  if (!user) throw new AuthError("userNotFound");

  const salt = randomHex(16);
  user.salt = salt;
  user.hash = await hashPassword(newPassword, salt);
  writeUsers(users);
  window.localStorage.removeItem(RESET_PREFIX + normalized);
}

export function localDeleteAccount(userId: string): void {
  writeUsers(readUsers().filter((user) => user.id !== userId));
  window.localStorage.removeItem(PROFILE_PREFIX + userId);
  window.localStorage.removeItem(MOVIES_PREFIX + userId);
  clearSession();
}

export function localLoadMovies(userId: string): Movie[] {
  // Normalize legacy rows saved before TMDB scores existed.
  return readJson<Movie[]>(MOVIES_PREFIX + userId, []).map((movie) => ({
    ...movie,
    voteAverage: normalizeVoteAverage(movie.voteAverage),
  }));
}

export function localSaveMovies(userId: string, movies: Movie[]): void {
  writeJson(MOVIES_PREFIX + userId, movies);
}

export function localExportAvatar(profile: UserProfile): string | null {
  return profile.avatarUrl;
}

export type { ThemePreference, Locale };
