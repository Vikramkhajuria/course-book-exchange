import { beforeEach, describe, expect, it } from "vitest";
import { stockholmToUtcIso } from "@/lib/format";
import {
  addSlot, checkDraft, createListing, deleteListing, emptyDraft, isDifferentEdition, MAX_OPEN_LISTINGS, markSold,
  openListingCount, priceHint, removeSlot, type ListingDraft,
} from "@/lib/listings";
import { applyTimeRules } from "@/lib/rules";
import { getState, now, resetSampleData, update } from "@/lib/store";

const good: ListingDraft = { ...emptyDraft("2nd"), priceMode: "price", price: "150", condition: "Good", markings: "Some highlighting" };
const inDays = (d: number) => new Date(now() + d * 86_400_000).toISOString();

beforeEach(() => resetSampleData()); // app clock starts at the sample moment, 25 Nov 2026

describe("Stockholm time", () => {
  it("converts winter and summer wall-clock time to UTC", () => {
    expect(stockholmToUtcIso("2026-11-27", "14:00")).toBe("2026-11-27T13:00:00.000Z");
    expect(stockholmToUtcIso("2026-07-01", "14:00")).toBe("2026-07-01T12:00:00.000Z");
    expect(stockholmToUtcIso("2026-11-27", "")).toBeNull();
  });
});

describe("listing draft", () => {
  it("requires choosing price or free", () => {
    expect(checkDraft({ ...good, priceMode: "" }).priceMode).toBeDefined();
    expect(checkDraft({ ...good, priceMode: "free", price: "" })).toEqual({});
  });
  it("checks the price range and blocks contact info in the note", () => {
    expect(checkDraft({ ...good, price: "2001" }).price).toBeDefined();
    expect(checkDraft({ ...good, note: "sms 0701234567" }).note).toMatch(/phone/);
    expect(checkDraft({ ...good, note: "x".repeat(301) }).note).toBeDefined();
  });
  it("detects a different edition", () => {
    expect(isDifferentEdition("8th edition", "8th")).toBe(false);
    expect(isDifferentEdition("7th", "8th")).toBe(true);
  });
});

describe("listing actions", () => {
  it("creates a listing that free hides price and negotiable", () => {
    const res = createListing("u-omar", "DA121G", "b1", { ...good, priceMode: "free", negotiable: true }, [{ startsAt: inDays(2), durationMin: 30, place: "Library" }]);
    expect(res.ok).toBe(true);
    const l = getState().listings.find((x) => res.ok && x.id === res.id);
    expect(l).toMatchObject({ priceSek: null, negotiable: false, status: "active" });
  });

  it("enforces the 10 open listings limit", () => {
    const slot = [{ startsAt: inDays(2), durationMin: 30 as const, place: "Library" }];
    while (openListingCount("u-omar") < MAX_OPEN_LISTINGS) createListing("u-omar", "DA121G", "b1", good, slot);
    expect(createListing("u-omar", "DA121G", "b1", good, slot).ok).toBe(false);
  });

  it("shows a price hint only with 3+ other priced listings", () => {
    // Seed listings l31-l35 share one book; three of them are priced (80, 50, 50 kr).
    const bookId = getState().listings.find((l) => l.id === "l31")!.bookId;
    const priced = getState().listings.filter((l) => l.bookId === bookId && l.priceSek != null);
    const hint = priceHint(bookId);
    expect(hint?.count).toBe(priced.length);
    expect(hint?.count).toBeGreaterThanOrEqual(3);
    // Remove priced listings until fewer than 3 remain -> no hint.
    update((s) => ({ ...s, listings: s.listings.filter((l) => !(l.bookId === bookId && l.priceSek != null) || l.id === priced[0]!.id) }));
    expect(priceHint(bookId)).toBeNull();
  });

  it("blocks deleting a slot or listing with an open booking", () => {
    // Sample booking bk1 (accepted) uses slot s5-1 on listing l5 (seller Maja).
    expect(removeSlot("s5-1")).toMatch(/can't be deleted/);
    expect(deleteListing("l5", "u-maja")).toMatch(/open bookings/);
    expect(markSold("l5", "u-anna")).toMatch(/own/);
  });

  it("rejects slots in the past or more than 30 days ahead", () => {
    expect(addSlot("l3", { date: "2026-11-24", time: "10:00", durationMin: 30, place: "Library" })).toMatch(/future/);
    expect(addSlot("l3", { date: "2027-01-10", time: "10:00", durationMin: 15, place: "Library" })).toMatch(/30 days/);
    expect(addSlot("l3", { date: "2026-11-27", time: "10:00", durationMin: 15, place: "Library" })).toBeNull();
  });

  it("expires active listings after their expiry time", () => {
    update((s) => ({ ...s, listings: s.listings.map((l) => (l.id === "l8" ? { ...l, expiresAt: inDays(-1) } : l)) }));
    const next = applyTimeRules(getState(), now());
    expect(next.listings.find((l) => l.id === "l8")?.status).toBe("expired");
  });
});
