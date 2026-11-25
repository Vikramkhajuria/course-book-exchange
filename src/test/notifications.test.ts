import { beforeEach, describe, expect, it } from "vitest";
import { acceptBooking, requestBooking } from "@/lib/bookings";
import { blockUser, reportTarget } from "@/lib/moderation";
import { activeListings } from "@/lib/sample-queries";
import { advanceClock, getState, resetSampleData, signInAs } from "@/lib/store";

const H = 3600_000;
const inbox = (userId: string, kind?: string) =>
  getState().notifications.filter((n) => n.userId === userId && (kind == null || n.kind === kind));
const book = (buyer: string, slot: string) => {
  const r = requestBooking(buyer, slot);
  if (!r.ok) throw new Error(r.error);
  return r.id;
};

// Clock starts at 25 Nov 2026 13:00 UTC. s4-2 (Lina's l4) is 26 Nov 14:00 UTC (15:00 Stockholm).
beforeEach(() => resetSampleData());

describe("notifications and simulated emails", () => {
  it("emails the seller about a new request with book, Stockholm time, place and nickname only", () => {
    book("u-omar", "s4-2");
    const [n] = inbox("u-lina", "request_new");
    const l4 = getState().listings.find((l) => l.id === "l4")!;
    const title = getState().books.find((b) => b.id === l4.bookId)!.title;
    expect(n?.email?.subject).toBe(`New request: ${title}`);
    expect(n?.email?.body).toContain("15:00"); // Stockholm, not UTC 14:00
    expect(n?.email?.body).toContain("Café in building 7");
    expect(n?.email?.body).toContain("With: Omar");
    expect(n?.email?.body).not.toMatch(/@/); // no email addresses
  });

  it("emails buyers on accept and auto-decline", () => {
    const a = book("u-omar", "s4-2");
    book("u-sofia", "s4-1");
    acceptBooking("u-lina", a);
    expect(inbox("u-omar", "request_accepted")).toHaveLength(1);
    expect(inbox("u-sofia", "request_declined")).toHaveLength(1);
  });

  it("fast-forward expires requests and sends reminders and the handover question once", () => {
    book("u-erik", "s10-2"); // Sofia's l10, 27 Nov, never answered
    const a = book("u-omar", "s4-2");
    acceptBooking("u-lina", a);

    advanceClock(3 * H); // 16:00, 22 h before s4-2 -> 24 h reminder to both
    expect(inbox("u-omar", "reminder_24h")).toHaveLength(1);
    expect(inbox("u-lina", "reminder_24h")).toHaveLength(1);
    advanceClock(H); // no duplicates
    expect(inbox("u-omar", "reminder_24h")).toHaveLength(1);

    advanceClock(19 * H); // 26 Nov 12:00, 2 h before
    expect(inbox("u-omar", "reminder_2h")).toHaveLength(1);
    expect(inbox("u-erik", "request_expired")).toHaveLength(0); // 23 h so far

    advanceClock(3 * H); // slot over, and 26 h since Erik's request
    expect(inbox("u-erik", "request_expired")).toHaveLength(1);
    expect(inbox("u-omar", "handover_question")).toHaveLength(1);
    expect(inbox("u-lina", "handover_question")[0]?.email).toBeDefined();
  });
});

describe("report and block", () => {
  it("saves a report", () => {
    expect(reportTarget("u-anna", "listing", "l4", "Spam or scam", "")).toBeNull();
    expect(reportTarget("u-anna", "listing", "l4", "Made up", "")).toMatch(/reason/);
    expect(getState().reports).toHaveLength(1);
  });

  it("blocking hides listings both ways and cancels open bookings between the two", () => {
    const a = book("u-omar", "s4-2");
    acceptBooking("u-lina", a);
    expect(blockUser("u-lina", "u-omar")).toBeNull();
    expect(getState().bookings.find((b) => b.id === a)?.status).toBe("cancelled");
    expect(getState().listings.find((l) => l.id === "l4")?.status).toBe("active");
    expect(inbox("u-omar", "booking_cancelled")).toHaveLength(1);

    signInAs("u-omar"); // the blocked person no longer sees Lina's listings
    expect(activeListings().some((l) => l.sellerId === "u-lina")).toBe(false);
    signInAs("u-anna"); // others still do
    expect(activeListings().some((l) => l.sellerId === "u-lina")).toBe(true);
    expect(requestBooking("u-omar", "s4-1").ok).toBe(false);
  });
});
