import { z } from "zod";

/** Pure sign-in rules. Screens and the session hook only call these, so the rules stay testable. */

export const ROLES = ["household", "staff", "owner"] as const;
export type Role = (typeof ROLES)[number];

const sessionSchema = z.object({
  email: z.string(),
  role: z.enum(ROLES),
  householdId: z.string().nullable(),
});
export type Session = z.infer<typeof sessionSchema>;

export const MIN_PASSWORD_LENGTH = 6;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmail(email));
}

/** Reads a stored session; anything missing, damaged or of the wrong shape counts as signed out. */
export function parseSession(raw: string | null | undefined): Session | null {
  if (!raw) return null;
  try {
    const parsed = sessionSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function homePathFor(role: Role): "/household" | "/staff" | "/owner" {
  if (role === "staff") return "/staff";
  if (role === "owner") return "/owner";
  return "/household";
}

export function canOpen(session: Session | null, role: Role): boolean {
  if (!session || session.role !== role) return false;
  return role !== "household" || session.householdId !== null;
}

/** Returns what to tell the person, or null when the form can be sent. */
export function validateSignIn(email: string, password: string): string | null {
  if (!isValidEmail(email)) return "Enter a valid email address.";
  if (password.length === 0) return "Enter your password.";
  return null;
}

export interface SignUpInput {
  householdId: string;
  email: string;
  password: string;
  confirm: string;
}

export function validateSignUp(input: SignUpInput): string | null {
  if (!input.householdId) return "Choose your household.";
  if (!isValidEmail(input.email)) return "Enter a valid email address.";
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (input.password !== input.confirm) return "Passwords do not match.";
  return null;
}
