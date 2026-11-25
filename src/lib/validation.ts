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

const SAFETY = "For everyone's safety, contact happens only through bookings and in-app messages.";

// Patterns for contact details people should not share in free text.
const EMAIL_RE = /[^\s@]+\s*(?:@|\(at\)|\[at\])\s*[^\s@]+\.[a-z]{2,}/i;
const URL_RE = /\b(?:https?:\/\/|www\.)\S+/i;
// Bare domains such as "example.se" or "bit.ly/abc" (common top-level domains only, to avoid false alarms).
const DOMAIN_RE = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|se|nu|net|org|io|eu|info|me|app|dev|co|uk|de|dk|no|fi|ly|gl|gg|link)\b/i;
// A run of digits with spaces, dashes, dots or brackets between them.
const DIGIT_RUN_RE = /\+?\d[\d\s().-]*\d/g;

/**
 * Returns an explanation if the text contains an email address, a phone number (7+ digits)
 * or a web link; otherwise null. Used for listing notes and booking messages.
 */
export function findContactInfo(text: string): string | null {
  if (EMAIL_RE.test(text)) return `Please remove the email address. ${SAFETY}`;
  if (URL_RE.test(text) || DOMAIN_RE.test(text)) return `Please remove the web link. ${SAFETY}`;
  for (const run of text.match(DIGIT_RUN_RE) ?? []) {
    if (run.replace(/\D/g, "").length >= 7) return `Please remove the phone number. ${SAFETY}`;
  }
  return null;
}

/** Whole number in the given range, written with digits only ("120", not "120.5" or "1e2"). */
export function parseWholeNumber(input: string, min: number, max: number): number | null {
  const t = input.trim();
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return n >= min && n <= max ? n : null;
}

/** The one-time code is simulated: this is the only code that works. */
export const DEMO_CODE = "123456";

export const NICKNAME_RULE = /^[A-Za-z0-9_.-]{3,20}$/;
