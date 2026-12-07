import { describe, expect, it } from "vitest";
import {
  hasErrors,
  isValidEmail,
  isValidPassword,
  isValidUsername,
  passwordStrength,
  validateSignup,
} from "@/lib/domain/auth";

const valid = {
  email: "ana@example.com",
  password: "secreto123",
  confirmPassword: "secreto123",
  username: "ana_99",
};

describe("signup validation", () => {
  it("accepts a valid signup", () => {
    expect(validateSignup(valid)).toEqual({});
    expect(hasErrors(validateSignup(valid))).toBe(false);
  });

  it("requires every field", () => {
    const errors = validateSignup({
      email: "",
      password: "",
      confirmPassword: "",
      username: "",
    });
    expect(errors).toEqual({
      email: "required",
      password: "required",
      confirmPassword: "required",
      username: "required",
    });
  });

  it("rejects malformed emails", () => {
    expect(isValidEmail("ana@example")).toBe(false);
    expect(isValidEmail("ana @example.com")).toBe(false);
    expect(isValidEmail(" ana@example.com ")).toBe(true);
    expect(validateSignup({ ...valid, email: "nope" }).email).toBe("emailInvalid");
  });

  it("requires at least 8 characters of password", () => {
    expect(isValidPassword("1234567")).toBe(false);
    expect(isValidPassword("12345678")).toBe(true);
    expect(validateSignup({ ...valid, password: "corta", confirmPassword: "corta" }).password).toBe(
      "passwordShort",
    );
  });

  it("requires matching passwords", () => {
    expect(validateSignup({ ...valid, confirmPassword: "otra" }).confirmPassword).toBe(
      "passwordMismatch",
    );
  });

  it("accepts 3–20 alphanumeric usernames with underscores", () => {
    expect(isValidUsername("ab")).toBe(false);
    expect(isValidUsername("ana-99")).toBe(false);
    expect(isValidUsername("ana_99")).toBe(true);
    expect(validateSignup({ ...valid, username: "a b" }).username).toBe("usernameInvalid");
  });

  it("rejects usernames taken case-insensitively", () => {
    expect(validateSignup(valid, ["Ana_99"]).username).toBe("usernameTaken");
    expect(validateSignup(valid, ["otra"]).username).toBeUndefined();
  });

  it("scores password strength", () => {
    expect(passwordStrength("abc")).toBe(0);
    expect(passwordStrength("abcdefgh")).toBe(1);
    expect(passwordStrength("Abcdefgh1234!")).toBe(4);
  });
});
