// Input validation for the prototype. Pure functions, unit tested in src/test/validation.test.ts.

export const STUDENT_DOMAIN = "@stud.hkr.se";

export type EmailCheck = { ok: true; email: string } | { ok: false; error: string };

/**
 * Accepts only HKR student addresses. Trims and lowercases first, then:
 * exactly one "@", no "+" before the "@", and the address must end exactly in @stud.hkr.se.
 */
export function checkStudentEmail(input: string): EmailCheck {
  const email = input.trim().toLowerCase();
  if (!email) return { ok: false, error: "Enter your student email." };

  const atCount = email.split("@").length - 1;
  if (atCount !== 1) return { ok: false, error: "An email address must contain exactly one @." };

  const [local = ""] = email.split("@");
  if (local.includes("+")) return { ok: false, error: "Addresses with a + before the @ are not accepted." };
  if (!email.endsWith(STUDENT_DOMAIN)) return { ok: false, error: `Use your HKR student email ending in ${STUDENT_DOMAIN}.` };
  // Simple sanity check of the part before the @ (letters, digits, dot, underscore, hyphen).
  if (!/^[a-z0-9._-]+$/.test(local)) return { ok: false, error: "The part before the @ can only use letters, numbers, . _ and -." };

  return { ok: true, email };
}

/** The one-time code is simulated: this is the only code that works. */
export const DEMO_CODE = "123456";

export const NICKNAME_RULE = /^[A-Za-z0-9_.-]{3,20}$/;
