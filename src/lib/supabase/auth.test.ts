import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@supabase/supabase-js";
import { AuthError } from "@/lib/storage/local";
import type { UserProfile } from "@/lib/types";
import {
  cloudChangePassword,
  cloudDeleteAccount,
  cloudRequestReset,
  cloudSessionProfile,
  cloudSignIn,
  cloudSignOut,
  cloudSignUp,
  cloudUpdateProfile,
  loadCloudProfile,
  updateRecoveredPassword,
} from "@/lib/supabase/auth";

const mocks = vi.hoisted(() => ({ client: {} as Record<string, unknown> }));

vi.mock("@/lib/supabase/client", () => ({
  getSupabaseClient: () => mocks.client,
}));

const user = {
  id: "u1",
  email: "ana@example.com",
  created_at: "2026-01-01T00:00:00Z",
} as unknown as User;

const profileRow = {
  id: "u1",
  username: "ana",
  avatar_url: null,
  language: "es",
  theme: "dark",
  created_at: "2026-01-01T00:00:00Z",
};

const profile: UserProfile = {
  id: "u1",
  username: "ana",
  email: "ana@example.com",
  avatarUrl: null,
  language: "es",
  theme: "dark",
  createdAt: "2026-01-01T00:00:00Z",
};

interface QueryResult {
  data?: unknown;
  error?: { code?: string; message?: string } | null;
}

function queryChain(result: QueryResult) {
  const chain = {
    select: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    update: vi.fn(() => chain),
    maybeSingle: vi.fn(async () => result),
    single: vi.fn(async () => result),
  };
  return chain;
}

function clientWith(overrides: Record<string, unknown> = {}) {
  return {
    auth: {
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      getSession: vi.fn(),
      signOut: vi.fn(),
      updateUser: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      ...(overrides.auth as object),
    },
    from: vi.fn(),
    storage: {},
    ...overrides,
  };
}

beforeEach(() => {
  mocks.client = clientWith();
  vi.restoreAllMocks();
});

describe("loadCloudProfile", () => {
  it("returns a mapped profile", async () => {
    const chain = queryChain({ data: profileRow, error: null });
    mocks.client.from = vi.fn(() => chain);

    await expect(loadCloudProfile(user)).resolves.toEqual(profile);
  });

  it("throws userNotFound when the profile is missing", async () => {
    const chain = queryChain({ data: null, error: null });
    mocks.client.from = vi.fn(() => chain);

    await expect(loadCloudProfile(user)).rejects.toMatchObject({
      code: "userNotFound",
    });
  });

  it("maps duplicate usernames to usernameTaken", async () => {
    const chain = queryChain({
      data: null,
      error: { code: "23505", message: "duplicate key value" },
    });
    mocks.client.from = vi.fn(() => chain);

    await expect(loadCloudProfile(user)).rejects.toMatchObject({
      code: "usernameTaken",
    });
  });
});

describe("cloudSignUp", () => {
  const input = { email: "ana@example.com", password: "secreto123", username: "ana" };

  it("creates the account and loads the profile", async () => {
    const client = clientWith();
    client.auth.signUp.mockResolvedValue({
      data: { user, session: { access_token: "t" } },
      error: null,
    });
    const chain = queryChain({ data: profileRow, error: null });
    client.from.mockReturnValue(chain);
    mocks.client = client;

    await expect(cloudSignUp(input)).resolves.toEqual(profile);
    expect(client.auth.signUp).toHaveBeenCalledWith({
      email: input.email,
      password: input.password,
      options: { data: { username: input.username } },
    });
  });

  it("rejects when email confirmation is required", async () => {
    const client = clientWith();
    client.auth.signUp.mockResolvedValue({
      data: { user, session: null },
      error: null,
    });
    mocks.client = client;

    await expect(cloudSignUp(input)).rejects.toMatchObject({
      message: "email_confirmation_required",
    });
  });

  it("rejects when no user is returned", async () => {
    const client = clientWith();
    client.auth.signUp.mockResolvedValue({ data: { user: null }, error: null });
    mocks.client = client;

    await expect(cloudSignUp(input)).rejects.toMatchObject({
      message: "signup_failed",
    });
  });

  it("maps signup errors", async () => {
    const client = clientWith();
    client.auth.signUp.mockResolvedValue({
      data: {},
      error: { code: "user_already_exists", message: "exists" },
    });
    mocks.client = client;

    await expect(cloudSignUp(input)).rejects.toMatchObject({
      code: "emailTaken",
    });
  });
});

describe("cloudSignIn", () => {
  it("returns the profile for valid credentials", async () => {
    const client = clientWith();
    client.auth.signInWithPassword.mockResolvedValue({
      data: { user },
      error: null,
    });
    const chain = queryChain({ data: profileRow, error: null });
    client.from.mockReturnValue(chain);
    mocks.client = client;

    await expect(cloudSignIn("ana@example.com", "secreto123")).resolves.toEqual(
      profile,
    );
  });

  it("maps invalid credentials", async () => {
    const client = clientWith();
    client.auth.signInWithPassword.mockResolvedValue({
      data: {},
      error: { message: "Invalid login credentials" },
    });
    mocks.client = client;

    await expect(
      cloudSignIn("ana@example.com", "nope"),
    ).rejects.toMatchObject({ code: "invalidCredentials" });
  });

  it("maps missing users", async () => {
    const client = clientWith();
    client.auth.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: null,
    });
    mocks.client = client;

    await expect(
      cloudSignIn("ana@example.com", "secreto123"),
    ).rejects.toMatchObject({ code: "invalidCredentials" });
  });
});

describe("cloudSessionProfile", () => {
  it("returns null without a session", async () => {
    const client = clientWith();
    client.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    mocks.client = client;

    await expect(cloudSessionProfile()).resolves.toBeNull();
  });

  it("loads the profile from the stored session", async () => {
    const client = clientWith();
    client.auth.getSession.mockResolvedValue({
      data: { session: { user } },
      error: null,
    });
    const chain = queryChain({ data: profileRow, error: null });
    client.from.mockReturnValue(chain);
    mocks.client = client;

    await expect(cloudSessionProfile()).resolves.toEqual(profile);
  });

  it("maps session errors", async () => {
    const client = clientWith();
    client.auth.getSession.mockResolvedValue({
      data: {},
      error: { message: "boom" },
    });
    mocks.client = client;

    await expect(cloudSessionProfile()).rejects.toBeInstanceOf(AuthError);
  });
});

describe("cloudSignOut", () => {
  it("signs out", async () => {
    const client = clientWith();
    client.auth.signOut.mockResolvedValue({ error: null });
    mocks.client = client;

    await expect(cloudSignOut()).resolves.toBeUndefined();
  });

  it("throws mapped errors", async () => {
    const client = clientWith();
    client.auth.signOut.mockResolvedValue({ error: { message: "boom" } });
    mocks.client = client;

    await expect(cloudSignOut()).rejects.toBeInstanceOf(AuthError);
  });
});

describe("cloudUpdateProfile", () => {
  it("returns the profile unchanged without a patch", async () => {
    const from = vi.fn();
    mocks.client.from = from;

    await expect(cloudUpdateProfile(profile, {})).resolves.toBe(profile);
    expect(from).not.toHaveBeenCalled();
  });

  it("updates profile fields and returns the mapped row", async () => {
    const chain = queryChain({
      data: { ...profileRow, theme: "light", avatar_url: "https://a/b.webp" },
      error: null,
    });
    const client = clientWith({ from: vi.fn(() => chain) });
    mocks.client = client;

    await expect(
      cloudUpdateProfile(profile, {
        username: "ana2",
        avatarUrl: "https://a/b.webp",
        language: "en",
        theme: "light",
      }),
    ).resolves.toMatchObject({
      username: "ana",
      avatarUrl: "https://a/b.webp",
      language: "es",
      theme: "light",
    });
    expect(chain.update).toHaveBeenCalledWith({
      username: "ana2",
      avatar_url: "https://a/b.webp",
      language: "en",
      theme: "light",
    });
  });

  it("maps duplicate usernames", async () => {
    const chain = queryChain({
      data: null,
      error: { code: "23505", message: "duplicate" },
    });
    mocks.client = clientWith({ from: vi.fn(() => chain) });

    await expect(
      cloudUpdateProfile(profile, { username: "ana2" }),
    ).rejects.toMatchObject({ code: "usernameTaken" });
  });
});

describe("cloudChangePassword", () => {
  it("verifies the current password before updating", async () => {
    const client = clientWith();
    client.auth.signInWithPassword.mockResolvedValue({
      data: { user },
      error: null,
    });
    client.auth.updateUser.mockResolvedValue({ error: null });
    mocks.client = client;

    await expect(
      cloudChangePassword(profile, "secreto123", "secreto456"),
    ).resolves.toBeUndefined();
    expect(client.auth.updateUser).toHaveBeenCalledWith({
      password: "secreto456",
    });
  });

  it("rejects a wrong current password", async () => {
    const client = clientWith();
    client.auth.signInWithPassword.mockResolvedValue({
      data: {},
      error: { message: "invalid" },
    });
    mocks.client = client;

    await expect(
      cloudChangePassword(profile, "nope", "secreto456"),
    ).rejects.toMatchObject({ code: "wrongPassword" });
  });

  it("maps update errors", async () => {
    const client = clientWith();
    client.auth.signInWithPassword.mockResolvedValue({
      data: { user },
      error: null,
    });
    client.auth.updateUser.mockResolvedValue({
      error: { code: "weak_password", message: "weak" },
    });
    mocks.client = client;

    await expect(
      cloudChangePassword(profile, "secreto123", "123"),
    ).rejects.toMatchObject({ code: "weakPassword" });
  });
});

describe("password recovery", () => {
  it("sends a link pointing at /restablecer", async () => {
    const client = clientWith();
    client.auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    mocks.client = client;

    await cloudRequestReset("ana@example.com");
    expect(client.auth.resetPasswordForEmail).toHaveBeenCalledWith(
      "ana@example.com",
      { redirectTo: `${window.location.origin}/restablecer` },
    );
  });

  it("maps invalid recovery tokens", async () => {
    const client = clientWith();
    client.auth.resetPasswordForEmail.mockResolvedValue({
      error: { code: "otp_expired", message: "expired" },
    });
    mocks.client = client;

    await expect(cloudRequestReset("ana@example.com")).rejects.toMatchObject({
      code: "invalidCode",
    });
  });

  it("updates the recovered password", async () => {
    const client = clientWith();
    client.auth.updateUser.mockResolvedValue({ error: null });
    mocks.client = client;

    await expect(updateRecoveredPassword("secreto789")).resolves.toBeUndefined();
  });

  it("maps update errors while recovering", async () => {
    const client = clientWith();
    client.auth.updateUser.mockResolvedValue({
      error: { code: "weak_password", message: "weak" },
    });
    mocks.client = client;

    await expect(updateRecoveredPassword("123")).rejects.toMatchObject({
      code: "weakPassword",
    });
  });
});

describe("cloudDeleteAccount", () => {
  it("rejects without an access token", async () => {
    const client = clientWith();
    client.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    mocks.client = client;

    await expect(cloudDeleteAccount()).rejects.toMatchObject({
      code: "userNotFound",
    });
  });

  it("rejects when the server route fails", async () => {
    const client = clientWith();
    client.auth.getSession.mockResolvedValue({
      data: { session: { access_token: "t" } },
      error: null,
    });
    mocks.client = client;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("no", { status: 500 })),
    );

    await expect(cloudDeleteAccount()).rejects.toMatchObject({
      code: "unknown",
    });
    vi.unstubAllGlobals();
  });

  it("deletes the account and signs out", async () => {
    const client = clientWith();
    client.auth.getSession.mockResolvedValue({
      data: { session: { access_token: "t" } },
      error: null,
    });
    client.auth.signOut.mockResolvedValue({ error: null });
    mocks.client = client;
    const fetchMock = vi.fn(async () => new Response("ok", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(cloudDeleteAccount()).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith("/api/account/delete", {
      method: "POST",
      headers: { Authorization: "Bearer t" },
    });
    expect(client.auth.signOut).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
