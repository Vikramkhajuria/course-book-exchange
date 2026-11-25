import { describe, expect, it } from "vitest";
import { checkStudentEmail, findContactInfo, parseWholeNumber } from "@/lib/validation";

describe("findContactInfo", () => {
  it.each([
    "Mail me at anna@gmail.com",
    "anna (at) gmail.com",
    "Call 070-123 45 67",
    "+46 70 123 45 67",
    "See https://example.com",
    "www.blocket.se/ad",
    "check bit.ly/abc",
  ])("blocks %s", (t) => {
    expect(findContactInfo(t)).not.toBeNull();
  });

  it.each(["Some highlighting in chapters 1-4.", "Pages 100-250 have notes", "Like new, 2nd edition, e.g. no marks", ""])(
    "allows %s",
    (t) => {
      expect(findContactInfo(t)).toBeNull();
    },
  );
});

describe("parseWholeNumber", () => {
  it("accepts whole numbers in range", () => {
    expect(parseWholeNumber("1", 1, 2000)).toBe(1);
    expect(parseWholeNumber(" 2000 ", 1, 2000)).toBe(2000);
  });
  it.each(["0", "2001", "12.5", "1e2", "-5", "", "abc"])("rejects %s", (t) => {
    expect(parseWholeNumber(t, 1, 2000)).toBeNull();
  });
});

describe("checkStudentEmail", () => {
  it("accepts a student address, trimmed and lowercased", () => {
    expect(checkStudentEmail("  Anna.Svensson@STUD.HKR.SE ")).toEqual({ ok: true, email: "anna.svensson@stud.hkr.se" });
  });

  it.each([
    ["", "empty"],
    ["anna@hkr.se", "staff domain"],
    ["anna@stud.hkr.se.evil.com", "does not end in the domain"],
    ["anna@sub.stud.hkr.se", "subdomain"],
    ["anna+test@stud.hkr.se", "plus before @"],
    ["anna@x@stud.hkr.se", "two @"],
    ["@stud.hkr.se", "empty local part"],
    ["an na@stud.hkr.se", "space in local part"],
  ])("rejects %s (%s)", (input) => {
    expect(checkStudentEmail(input).ok).toBe(false);
  });
});
