import { describe, expect, it } from "vitest";

import {
  canOpen,
  homePathFor,
  isValidEmail,
  normalizeEmail,
  parseSession,
  validateSignIn,
  validateSignUp,
  type Session,
} from "@/lib/auth";

const household: Session = { email: "khan@gokula-demo.com", role: "household", householdId: "h1" };
const staff: Session = { email: "staff@gokula-demo.com", role: "staff", householdId: null };
const owner: Session = { email: "owner@gokula-demo.com", role: "owner", householdId: null };

describe("sessions", () => {
  it("reads a saved sign-in and treats anything else as signed out", () => {
    expect(parseSession(JSON.stringify(household))).toEqual(household);
    expect(parseSession(null)).toBeNull();
    expect(parseSession("")).toBeNull();
    expect(parseSession("not json")).toBeNull();
    expect(
      parseSession(JSON.stringify({ email: "a@b.co", role: "admin", householdId: null })),
    ).toBeNull();
  });

  it("sends each role to its own page", () => {
    expect(homePathFor("household")).toBe("/household");
    expect(homePathFor("staff")).toBe("/staff");
    expect(homePathFor("owner")).toBe("/owner");
  });

  it("lets a person open only the page for their own role", () => {
    expect(canOpen(owner, "owner")).toBe(true);
    expect(canOpen(owner, "staff")).toBe(false);
    expect(canOpen(staff, "owner")).toBe(false);
    expect(canOpen(household, "household")).toBe(true);
    expect(canOpen(household, "owner")).toBe(false);
    expect(canOpen(null, "owner")).toBe(false);
  });

  it("does not open the household page without a household", () => {
    expect(canOpen({ email: "x@y.co", role: "household", householdId: null }, "household")).toBe(
      false,
    );
  });
});

describe("email and form rules", () => {
  it("ignores case and spaces in an email", () => {
    expect(normalizeEmail("  Khan@Gokula-Demo.com ")).toBe("khan@gokula-demo.com");
    expect(isValidEmail("khan@gokula-demo.com")).toBe(true);
    expect(isValidEmail("khan@gokula")).toBe(false);
    expect(isValidEmail("khan gokula@demo.com")).toBe(false);
  });

  it("checks the sign-in form before sending it", () => {
    expect(validateSignIn("khan@gokula-demo.com", "Gokula@2026")).toBeNull();
    expect(validateSignIn("nope", "Gokula@2026")).toBe("Enter a valid email address.");
    expect(validateSignIn("khan@gokula-demo.com", "")).toBe("Enter your password.");
  });

  it("checks the create-account form before sending it", () => {
    const ok = {
      householdId: "h1",
      email: "rao@example.com",
      password: "secret1",
      confirm: "secret1",
    };
    expect(validateSignUp(ok)).toBeNull();
    expect(validateSignUp({ ...ok, householdId: "" })).toBe("Choose your household.");
    expect(validateSignUp({ ...ok, email: "rao" })).toBe("Enter a valid email address.");
    expect(validateSignUp({ ...ok, password: "abc", confirm: "abc" })).toBe(
      "Password must be at least 6 characters.",
    );
    expect(validateSignUp({ ...ok, confirm: "secret2" })).toBe("Passwords do not match.");
  });
});
