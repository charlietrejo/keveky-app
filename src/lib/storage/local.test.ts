import { beforeEach, describe, expect, it } from "vitest";
import {
  AuthError,
  localChangePassword,
  localDeleteAccount,
  localGetSession,
  localLoadMovies,
  localRequestReset,
  localResetPassword,
  localSignIn,
  localSignOut,
  localSignUp,
  localUpdateProfile,
} from "@/lib/storage/local";

describe("local auth", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("signs up, keeps a session and restores it", async () => {
    const profile = await localSignUp({
      email: "Ana@Example.com",
      password: "secreto123",
      username: "ana",
    });

    expect(profile.email).toBe("ana@example.com");
    expect(profile.language).toBe("es");
    expect(localGetSession()?.username).toBe("ana");
    expect(localLoadMovies(profile.id)).toEqual([]);
  });

  it("normalizes legacy movie rows without a TMDB score", () => {
    localStorage.setItem(
      "keveky.movies.v1.u1",
      JSON.stringify([
        { title: "Sin puntaje" },
        { title: "Con puntaje", voteAverage: 8.26 },
        { title: "Fuera de rango", voteAverage: 42 },
      ]),
    );

    const loaded = localLoadMovies("u1");
    expect(loaded.map((movie) => movie.voteAverage)).toEqual([null, 8.3, null]);
  });

  it("rejects duplicate emails and usernames", async () => {
    await localSignUp({
      email: "ana@example.com",
      password: "secreto123",
      username: "ana",
    });

    await expect(
      localSignUp({
        email: "ana@example.com",
        password: "secreto123",
        username: "otra",
      }),
    ).rejects.toMatchObject({ code: "emailTaken" });

    await expect(
      localSignUp({
        email: "otra@example.com",
        password: "secreto123",
        username: "ANA",
      }),
    ).rejects.toMatchObject({ code: "usernameTaken" });
  });

  it("signs in with the right password only", async () => {
    await localSignUp({
      email: "ana@example.com",
      password: "secreto123",
      username: "ana",
    });
    localSignOut();
    expect(localGetSession()).toBeNull();

    await expect(localSignIn("ana@example.com", "incorrecta")).rejects.toBeInstanceOf(
      AuthError,
    );
    const profile = await localSignIn("ana@example.com", "secreto123");
    expect(profile.username).toBe("ana");
    expect(localGetSession()?.id).toBe(profile.id);
  });

  it("updates profile fields and enforces unique usernames", async () => {
    const ana = await localSignUp({
      email: "ana@example.com",
      password: "secreto123",
      username: "ana",
    });
    await localSignUp({
      email: "leo@example.com",
      password: "secreto123",
      username: "leo",
    });

    const updated = localUpdateProfile(ana.id, {
      username: "ana_2",
      language: "en",
      theme: "light",
    });
    expect(updated.username).toBe("ana_2");
    expect(updated.language).toBe("en");
    expect(updated.theme).toBe("light");

    await localSignIn("ana@example.com", "secreto123");
    expect(localGetSession()?.theme).toBe("light");

    expect(() => localUpdateProfile(ana.id, { username: "LEO" })).toThrow(
      AuthError,
    );
  });

  it("changes the password and resets it with a code", async () => {
    const profile = await localSignUp({
      email: "ana@example.com",
      password: "secreto123",
      username: "ana",
    });

    await expect(
      localChangePassword(profile.id, "mala", "nueva12345"),
    ).rejects.toMatchObject({ code: "wrongPassword" });
    await localChangePassword(profile.id, "secreto123", "nueva12345");

    localSignOut();
    await expect(localSignIn("ana@example.com", "secreto123")).rejects.toBeInstanceOf(
      AuthError,
    );
    await expect(localSignIn("ana@example.com", "nueva12345")).resolves.toBeTruthy();

    const reset = localRequestReset("ana@example.com");
    expect(reset?.code).toHaveLength(6);
    await expect(
      localResetPassword("ana@example.com", "000000", "otra12345"),
    ).rejects.toMatchObject({ code: "invalidCode" });
    await localResetPassword("ana@example.com", reset!.code, "otra12345");

    localSignOut();
    await expect(localSignIn("ana@example.com", "otra12345")).resolves.toBeTruthy();
  });

  it("deletes the account and all its data", async () => {
    const profile = await localSignUp({
      email: "ana@example.com",
      password: "secreto123",
      username: "ana",
    });

    localDeleteAccount(profile.id);
    expect(localGetSession()).toBeNull();
    expect(localLoadMovies(profile.id)).toEqual([]);
  });
});
