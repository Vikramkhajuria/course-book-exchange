// Listing and slot rules + actions (Part B). All checks run here, not only in the UI,
// so every screen gets the same behaviour. Times use the app clock (store.now()).
import { stockholmToUtcIso } from "@/lib/format";
import { LISTING_LIFETIME_MS } from "@/lib/rules";
import { getState, newId, now, nowIso, update, type ListingStatus, type StoreListing, type StoreSlot } from "@/lib/store";
import { findContactInfo, parseWholeNumber } from "@/lib/validation";

// ---------- Constants ----------

export const MAX_OPEN_LISTINGS = 10;
export const PRICE_MIN = 1;
export const PRICE_MAX = 2000;
export const NOTE_MAX = 300;
export const PLACE_MAX = 80;
export const SLOT_MAX_DAYS_AHEAD = 30;

export const CONDITIONS = ["Like new", "Good", "Fair", "Worn"] as const;
export const MARKINGS = [
  "No notes or highlighting",
  "A few pencil notes",
  "Some highlighting",
  "Lots of notes or highlighting",
] as const;
/** Suggested meeting places (the seller can also type their own). */
export const PLACES = [
  "Library entrance, Kristianstad campus",
  "Main entrance, building 1",
  "Café in building 7",
  "Student union lounge",
  "Bus stop outside campus",
] as const;

export const STATUS_LABEL: Record<ListingStatus, string> = { active: "Active", reserved: "Reserved", sold: "Sold", expired: "Expired" };

// ---------- Helpers ----------

/** Booking statuses that keep a slot taken and block deleting it. */
export const isOpenBooking = (status: string) => status === "requested" || status === "accepted";

export const hasOpenBookings = (listingId: string) =>
  getState().bookings.some((b) => b.listingId === listingId && isOpenBooking(b.status));

/** Active + Reserved listings count towards the limit (a Reserved one can become Active again). */
export const openListingCount = (userId: string) =>
  getState().listings.filter((l) => l.sellerId === userId && (l.status === "active" || l.status === "reserved")).length;

/** "8th", "8th ed.", "8th edition" and "8" all count as the same edition. */
const normEdition = (e: string) => e.toLowerCase().replace(/edition|ed\.?/g, "").replace(/(st|nd|rd|th)\b/g, "").replace(/[^a-z0-9]/g, "");
/** Only compares when both editions are known (some HKR books list no edition). */
export const isDifferentEdition = (owned: string, bookEdition: string) =>
  owned.trim() !== "" && bookEdition.trim() !== "" && normEdition(owned) !== normEdition(bookEdition);

/**
 * Average/min/max price of other priced listings of the same book (any status; free ones skipped).
 * Returns null when fewer than 3 exist, so the hint is never based on one or two prices.
 */
export function priceHint(bookId: string, excludeListingId?: string) {
  const prices = getState()
    .listings.filter((l) => l.bookId === bookId && l.id !== excludeListingId && l.priceSek != null)
    .map((l) => l.priceSek as number);
  if (prices.length < 3) return null;
  return {
    count: prices.length,
    avg: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

// ---------- Listing draft ----------

export type ListingDraft = {
  priceMode: "" | "price" | "free"; // "" = not chosen yet (the choice is required)
  price: string;
  negotiable: boolean;
  condition: string;
  markings: string;
  editionOwned: string;
  note: string;
};
export type DraftErrors = Partial<Record<keyof ListingDraft, string>>;

export const emptyDraft = (edition = ""): ListingDraft => ({
  priceMode: "", price: "", negotiable: false, condition: "", markings: "", editionOwned: edition, note: "",
});

export function checkDraft(d: ListingDraft): DraftErrors {
  const e: DraftErrors = {};
  if (d.priceMode === "") e.priceMode = "Choose a price or give it away for free.";
  if (d.priceMode === "price" && parseWholeNumber(d.price, PRICE_MIN, PRICE_MAX) == null)
    e.price = `Enter a whole number from ${PRICE_MIN} to ${PRICE_MAX} kr.`;
  if (!(CONDITIONS as readonly string[]).includes(d.condition)) e.condition = "Choose the condition.";
  if (!d.markings) e.markings = "Choose how much the book is marked.";
  // Edition is optional: HKR doesn't list an edition for every book.
  if (d.editionOwned.trim().length > 20) e.editionOwned = "Keep the edition short, for example 8th.";
  if (d.note.length > NOTE_MAX) e.note = `The note can be at most ${NOTE_MAX} characters.`;
  else {
    const contact = findContactInfo(d.note);
    if (contact) e.note = contact;
  }
  return e;
}

/** Draft -> the listing fields it controls. Free hides (clears) price and negotiable. */
function draftFields(d: ListingDraft) {
  const free = d.priceMode === "free";
  return {
    priceSek: free ? null : parseWholeNumber(d.price, PRICE_MIN, PRICE_MAX),
    negotiable: free ? false : d.negotiable,
    condition: d.condition,
    description: d.markings,
    editionOwned: d.editionOwned.trim(),
    note: d.note.trim(),
  };
}

export const draftFromListing = (l: StoreListing): ListingDraft => ({
  priceMode: l.priceSek == null ? "free" : "price",
  price: l.priceSek == null ? "" : String(l.priceSek),
  negotiable: l.negotiable,
  condition: l.condition,
  markings: l.description,
  editionOwned: l.editionOwned,
  note: l.note,
});

// ---------- Slots ----------

export type SlotDraft = { date: string; time: string; durationMin: 15 | 30; place: string };
export type NewSlot = Pick<StoreSlot, "startsAt" | "durationMin" | "place">;

/** Validates one slot: future, at most 30 days ahead, a place, no duplicate start time. */
export function checkSlot(d: SlotDraft, existing: { startsAt: string }[]): { ok: true; slot: NewSlot } | { ok: false; error: string } {
  const startsAt = stockholmToUtcIso(d.date, d.time);
  if (!startsAt) return { ok: false, error: "Choose a date and a start time." };
  const t = Date.parse(startsAt);
  if (t <= now()) return { ok: false, error: "The time must be in the future." };
  if (t > now() + SLOT_MAX_DAYS_AHEAD * 24 * 3600_000) return { ok: false, error: `Slots can be at most ${SLOT_MAX_DAYS_AHEAD} days ahead.` };
  if (d.durationMin !== 15 && d.durationMin !== 30) return { ok: false, error: "Choose 15 or 30 minutes." };
  const place = d.place.trim();
  if (!place) return { ok: false, error: "Enter a meeting place on campus." };
  if (place.length > PLACE_MAX) return { ok: false, error: `Keep the place under ${PLACE_MAX} characters.` };
  const contact = findContactInfo(place);
  if (contact) return { ok: false, error: contact };
  if (existing.some((s) => s.startsAt === startsAt)) return { ok: false, error: "You already have a slot at that time." };
  return { ok: true, slot: { startsAt, durationMin: d.durationMin, place } };
}

/** Adds a slot to a saved listing. Returns an error message or null. */
export function addSlot(listingId: string, d: SlotDraft): string | null {
  const existing = getState().slots.filter((s) => s.listingId === listingId);
  const res = checkSlot(d, existing);
  if (!res.ok) return res.error;
  update((s) => ({ ...s, slots: [...s.slots, { id: newId("s"), listingId, ...res.slot }] }));
  return null;
}

/** Removes a slot unless a Requested or Accepted booking uses it. Returns an error message or null. */
export function removeSlot(slotId: string): string | null {
  if (getState().bookings.some((b) => b.slotId === slotId && isOpenBooking(b.status)))
    return "This slot has a requested or accepted booking, so it can't be deleted.";
  update((s) => ({ ...s, slots: s.slots.filter((x) => x.id !== slotId) }));
  return null;
}

// ---------- Listing actions (each returns an error message, or null on success) ----------

function ownListing(id: string, userId: string) {
  const l = getState().listings.find((x) => x.id === id);
  return l && l.sellerId === userId ? l : undefined;
}

export function createListing(
  sellerId: string,
  courseCode: string,
  bookId: string,
  d: ListingDraft,
  slots: NewSlot[],
): { ok: true; id: string } | { ok: false; error: string } {
  if (openListingCount(sellerId) >= MAX_OPEN_LISTINGS)
    return { ok: false, error: `You can have at most ${MAX_OPEN_LISTINGS} active listings. Mark one as sold or delete one first.` };
  if (Object.keys(checkDraft(d)).length > 0) return { ok: false, error: "Some details need fixing." };
  if (slots.length === 0) return { ok: false, error: "Add at least one time slot." };
  if (slots.some((x) => Date.parse(x.startsAt) <= now())) return { ok: false, error: "One of your slots is now in the past. Remove it and add a new one." };

  const id = newId("l");
  const created = nowIso();
  const listing: StoreListing = {
    id, bookId, courseCode, sellerId, ...draftFields(d),
    createdAt: created,
    expiresAt: new Date(now() + LISTING_LIFETIME_MS).toISOString(),
    status: "active",
  };
  update((s) => ({
    ...s,
    listings: [...s.listings, listing],
    slots: [...s.slots, ...slots.map((x) => ({ id: newId("s"), listingId: id, ...x }))],
  }));
  return { ok: true, id };
}

export function updateListing(id: string, userId: string, d: ListingDraft): string | null {
  const l = ownListing(id, userId);
  if (!l) return "You can only edit your own listings.";
  if (l.status !== "active") return "Only active listings can be edited.";
  if (Object.keys(checkDraft(d)).length > 0) return "Some details need fixing.";
  update((s) => ({ ...s, listings: s.listings.map((x) => (x.id === id ? { ...x, ...draftFields(d) } : x)) }));
  return null;
}

export function markSold(id: string, userId: string): string | null {
  const l = ownListing(id, userId);
  if (!l) return "You can only change your own listings.";
  if (l.status === "sold") return "This listing is already sold.";
  if (hasOpenBookings(id)) return "This listing has open bookings. Finish or cancel them first.";
  update((s) => ({ ...s, listings: s.listings.map((x) => (x.id === id ? { ...x, status: "sold" as const } : x)) }));
  return null;
}

export function deleteListing(id: string, userId: string): string | null {
  if (!ownListing(id, userId)) return "You can only delete your own listings.";
  if (hasOpenBookings(id)) return "This listing has open bookings. Cancel them first.";
  // Slots go with the listing. Past bookings and messages stay (they belong to both people).
  update((s) => ({ ...s, listings: s.listings.filter((x) => x.id !== id), slots: s.slots.filter((x) => x.listingId !== id) }));
  return null;
}

/** Expired -> Active for another 30 days (counts towards the limit again). */
export function renewListing(id: string, userId: string): string | null {
  const l = ownListing(id, userId);
  if (!l) return "You can only renew your own listings.";
  if (l.status !== "expired") return "Only expired listings can be renewed.";
  if (openListingCount(userId) >= MAX_OPEN_LISTINGS) return `You already have ${MAX_OPEN_LISTINGS} active listings.`;
  const expiresAt = new Date(now() + LISTING_LIFETIME_MS).toISOString();
  update((s) => ({ ...s, listings: s.listings.map((x) => (x.id === id ? { ...x, status: "active" as const, expiresAt } : x)) }));
  return null;
}
