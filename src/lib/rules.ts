// Time-based rules, applied to the whole state at the app clock's time (store.now()).
// Pure functions with type-only imports (store.ts imports this file at runtime, so no cycles).
// applyTimeRules returns the same object when nothing changed, so callers can skip saving.
import type { AppState, StoreBooking, StoreSlot } from "@/lib/store";

export const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/** An Active listing expires this long after it was published or renewed. */
export const LISTING_LIFETIME_DAYS = 30;
export const LISTING_LIFETIME_MS = LISTING_LIFETIME_DAYS * DAY_MS;

/** Booking timing rules. */
export const BOOK_MIN_LEAD_MS = 3 * HOUR_MS; // a slot must start at least 3 h after the request
export const DECISION_WINDOW_MS = 24 * HOUR_MS; // seller answers within 24 h ...
export const DECISION_CUTOFF_MS = 1 * HOUR_MS; // ... and at the latest 1 h before the slot
export const CANCEL_CUTOFF_MS = 2 * HOUR_MS; // cancel up to 2 h before the slot

/** When a Requested booking expires: 24 h after the request or 1 h before the slot, whichever is first. */
export const decisionDeadlineMs = (b: Pick<StoreBooking, "requestedAt">, slot: Pick<StoreSlot, "startsAt">) =>
  Math.min(Date.parse(b.requestedAt) + DECISION_WINDOW_MS, Date.parse(slot.startsAt) - DECISION_CUTOFF_MS);

export function applyTimeRules(s: AppState, nowMs: number): AppState {
  let changed = false;

  // 1. Active listings past their expiry time become Expired.
  const listings = s.listings.map((l) => {
    if (l.status === "active" && Date.parse(l.expiresAt) <= nowMs) {
      changed = true;
      return { ...l, status: "expired" as const };
    }
    return l;
  });

  // 2. Requested bookings the seller did not answer in time become Expired.
  const bookings = s.bookings.map((b) => {
    if (b.status !== "requested") return b;
    const slot = s.slots.find((x) => x.id === b.slotId);
    if (slot && decisionDeadlineMs(b, slot) > nowMs) return b;
    changed = true;
    return { ...b, status: "expired" as const, decidedAt: new Date(nowMs).toISOString() };
  });

  return changed ? { ...s, listings, bookings } : s;
}
