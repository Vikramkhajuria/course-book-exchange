import { describe, expect, it } from "vitest";
import { checkStudentEmail } from "@/lib/validation";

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
