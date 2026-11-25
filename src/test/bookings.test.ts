import { beforeEach, describe, expect, it } from "vitest";
import {
  acceptBooking, answerHandover, buildIcs, cancelBooking, checkMessage, declineBooking, icsEscape, requestBooking, sendMessage,
  whyCantBook,
} from "@/lib/bookings";
import { addSlot } from "@/lib/listings";
import { applyTimeRules } from "@/lib/rules";
import { getState, now, resetSampleData, update, type HandoverAnswer } from "@/lib/store";

const H = 3600_000;
const status = (id: string) => getState().bookings.find((b) => b.id === id)?.status;
const listingStatus = (id: string) => getState().listings.find((l) => l.id === id)?.status;
/** Moves the app clock (what Part D's fast-forward will do). */
const advance = (ms: number) => update((s) => ({ ...s, clockOffsetMs: s.clockOffsetMs + ms }));
const book = (buyer: string, slot: string) => {
  const r = requestBooking(buyer, slot);
  if (!r.ok) throw new Error(r.error);
  return r.id;
};

// Clock starts at 25 Nov 2026 13:00 UTC. Listing l4 (seller Lina) has free slots s4-1 (29 Nov) and s4-2 (26 Nov 14:00).
beforeEach(() => resetSampleData());

describe("requesting", () => {
  it("rejects own listing, blocked users, taken and too-soon slots", () => {
    expect(whyCantBook("u-anna", "s8-1")).toMatch(/own listing/); // l8 is Anna's
    expect(whyCantBook("u-anna", "s7-1")).toMatch(/can't book with this user/); // Anna blocked Jonas (l7)
    expect(whyCantBook("u-sofia", "s5-1")).toMatch(/not available/); // l5 is reserved
    advance(22 * H - 60_000); // 26 Nov 10:59, s4-2 starts at 14:00 -> just over 3 h ahead
    expect(whyCantBook("u-omar", "s4-2")).toBeNull();
    advance(2 * 60_000); // now just under 3 h
    expect(whyCantBook("u-omar", "s4-2")).toMatch(/3 hours/);
  });

  it("allows at most 3 open bookings per buyer", () => {
    // Erik has no sample bookings as a buyer.
    book("u-erik", "s4-1");
    book("u-erik", "s10-2");
    book("u-erik", "s11-2");
    expect(whyCantBook("u-erik", "s14-1")).toMatch(/at most 3/);
  });
});

describe("seller decision", () => {
  it("accept reserves the listing, declines other requests and opens messages", () => {
    const a = book("u-omar", "s4-1");
    const b = book("u-sofia", "s4-2");
    expect(sendMessage("u-omar", a, "Hi")).toMatch(/only while/);
    expect(acceptBooking("u-lina", a)).toBeNull();
    expect(status(a)).toBe("accepted");
    expect(status(b)).toBe("declined");
    expect(listingStatus("l4")).toBe("reserved");
    expect(sendMessage("u-omar", a, "See you there!")).toBeNull();
    expect(sendMessage("u-omar", a, "call me 0701234567")).toMatch(/phone/);
  });

  it("only the seller can answer", () => {
    const a = book("u-omar", "s4-1");
    expect(acceptBooking("u-omar", a)).toMatch(/Only the seller/);
    expect(declineBooking("u-lina", a)).toBeNull();
    expect(status(a)).toBe("declined");
  });

  it("expires after 24 hours", () => {
    const a = book("u-omar", "s4-1"); // slot 29 Nov, so the 24 h limit comes first
    advance(24 * H);
    update((s) => applyTimeRules(s, now()));
    expect(status(a)).toBe("expired");
  });

  it("expires 1 hour before the slot when that comes first", () => {
    // New slot today 20:00 Stockholm (19:00 UTC) -> deadline 18:00 UTC, before the 24 h limit.
    expect(addSlot("l4", { date: "2026-11-25", time: "20:00", durationMin: 15, place: "Library" })).toBeNull();
    const slotId = getState().slots.find((s) => s.listingId === "l4" && s.startsAt === "2026-11-25T19:00:00.000Z")!.id;
    const a = book("u-omar", slotId);
    advance(5 * H + 60_000);
    expect(acceptBooking("u-lina", a)).toMatch(/Too late/);
    expect(status(a)).toBe("expired");
  });
});

describe("cancel and handover", () => {
  const accepted = () => {
    const a = book("u-omar", "s4-2"); // 26 Nov 14:00 UTC, 30 min
    acceptBooking("u-lina", a);
    return a;
  };

  it("cancel up to 2 hours before frees the listing", () => {
    const a = accepted();
    advance(23 * H + 60_000); // just under 2 h before
    expect(cancelBooking("u-omar", a)).toMatch(/2 hours/);
  });

  it("cancel by seller makes the listing active again", () => {
    const a = accepted();
    expect(cancelBooking("u-lina", a)).toBeNull();
    expect(status(a)).toBe("cancelled");
    expect(listingStatus("l4")).toBe("active");
  });

  const after = (buyer: HandoverAnswer, seller?: HandoverAnswer) => {
    const a = accepted();
    expect(answerHandover("u-omar", a, buyer)).toMatch(/after the meeting/);
    advance(25.5 * H); // slot has ended
    answerHandover("u-omar", a, buyer);
    if (seller) answerHandover("u-lina", a, seller);
    return a;
  };

  it("both done -> completed and listing sold", () => {
    const a = after("done", "done");
    expect(status(a)).toBe("completed");
    expect(listingStatus("l4")).toBe("sold");
  });
  it("one answer only -> still waiting", () => {
    expect(status(after("done"))).toBe("accepted");
  });
  it("a no-show claim -> review right away", () => {
    expect(status(after("other_no_show"))).toBe("review");
  });
  it("conflicting answers -> review", () => {
    expect(status(after("done", "i_could_not_come"))).toBe("review");
  });
  it("both could not come -> missed, listing active again", () => {
    const a = after("i_could_not_come", "i_could_not_come");
    expect(status(a)).toBe("missed");
    expect(listingStatus("l4")).toBe("active");
  });
});

describe("messages and calendar", () => {
  it("checks messages", () => {
    expect(checkMessage("   ")).not.toBeNull();
    expect(checkMessage("x".repeat(501))).toMatch(/500/);
    expect(checkMessage("see www.example.com")).toMatch(/link/);
    expect(checkMessage("Thanks, see you at the library!")).toBeNull();
  });

  it("escapes .ics text and uses CRLF", () => {
    expect(icsEscape("a,b;c\\d\ne")).toBe("a\\,b\\;c\\\\d\\ne");
    const ics = buildIcs({ uid: "bk1", startMs: Date.UTC(2026, 10, 27, 13), endMs: Date.UTC(2026, 10, 27, 13, 30), title: "T", place: "Café, building 7", description: "x" });
    expect(ics).toContain("DTSTART:20261127T130000Z");
    expect(ics).toContain("LOCATION:Café\\, building 7");
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
  });

  it("can't delete a slot with an open booking but can add new ones", () => {
    book("u-omar", "s4-1");
    expect(addSlot("l4", { date: "2026-11-28", time: "09:00", durationMin: 15, place: "Library" })).toBeNull();
  });
});
