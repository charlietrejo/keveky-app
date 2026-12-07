export interface SignupInput {
  email: string;
  password: string;
  confirmPassword: string;
  username: string;
}

export type FieldErrors = Partial<Record<keyof SignupInput, string>>;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8;
}

export function isValidUsername(username: string): boolean {
  return USERNAME_PATTERN.test(username.trim());
}

/** Returns the error *codes*; the UI resolves them through the dictionaries. */
export function validateSignup(
  input: SignupInput,
  takenUsernames: string[] = [],
): FieldErrors {
  const errors: FieldErrors = {};
  const email = input.email.trim();
  const username = input.username.trim();

  if (!email) errors.email = "required";
  else if (!isValidEmail(email)) errors.email = "emailInvalid";

  if (!username) errors.username = "required";
  else if (!isValidUsername(username)) errors.username = "usernameInvalid";
  else if (takenUsernames.some((taken) => taken.toLowerCase() === username.toLowerCase()))
    errors.username = "usernameTaken";

  if (!input.password) errors.password = "required";
  else if (!isValidPassword(input.password)) errors.password = "passwordShort";

  if (!input.confirmPassword) errors.confirmPassword = "required";
  else if (input.confirmPassword !== input.password)
    errors.confirmPassword = "passwordMismatch";

  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

/** Password strength meter: 0–4, used only for the visual hint. */
export function passwordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^a-zA-Z0-9]/.test(password)) score += 1;
  return score;
}
