// Time-based rules, applied to the whole state at the app clock's time (store.now()).
// Pure functions with type-only imports (store.ts imports this file at runtime, so no cycles).
// applyTimeRules returns the same object when nothing changed, so callers can skip saving.
import { notify, notifyAll } from "@/lib/notifications";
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

/** Reminder windows: each reminder is sent once, only while its window is open. */
const REMINDER_24H_MS = 24 * HOUR_MS;
const REMINDER_2H_MS = 2 * HOUR_MS;

/** Replaces one booking (by id) with a patched copy of its *current* version in s. */
const patchBooking = (s: AppState, id: string, patch: (b: StoreBooking) => Partial<StoreBooking>): AppState => ({
  ...s,
  bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...patch(b) } : b)),
});

export function applyTimeRules(s: AppState, nowMs: number): AppState {
  const at = new Date(nowMs).toISOString();
  let next = s;

  // 1. Active listings past their expiry time become Expired.
  if (s.listings.some((l) => l.status === "active" && Date.parse(l.expiresAt) <= nowMs)) {
    next = {
      ...next,
      listings: next.listings.map((l) => (l.status === "active" && Date.parse(l.expiresAt) <= nowMs ? { ...l, status: "expired" as const } : l)),
    };
  }

  for (const b of s.bookings) {
    const slot = s.slots.find((x) => x.id === b.slotId);
    const sellerId = s.listings.find((l) => l.id === b.listingId)?.sellerId ?? "";

    // 2. Requested bookings the seller did not answer in time become Expired (buyer gets an email).
    if (b.status === "requested") {
      if (slot && decisionDeadlineMs(b, slot) > nowMs) continue;
      next = patchBooking(next, b.id, () => ({ status: "expired", decidedAt: at }));
      next = notify(next, b, b.buyerId, "request_expired", at);
      continue;
    }

    // 3. Accepted bookings: reminders 24 h and 2 h before, and the handover question after the slot.
    if (b.status !== "accepted" || !slot) continue;
    const start = Date.parse(slot.startsAt);
    const end = start + slot.durationMin * 60_000;
    const sent = b.sent ?? {};
    const both = [b.buyerId, sellerId];
    if (!sent.reminder24h && nowMs >= start - REMINDER_24H_MS && nowMs < start - REMINDER_2H_MS) {
      next = patchBooking(next, b.id, (cur) => ({ sent: { ...cur.sent, reminder24h: true } }));
      next = notifyAll(next, b, both, "reminder_24h", at);
    }
    if (!sent.reminder2h && nowMs >= start - REMINDER_2H_MS && nowMs < start) {
      next = patchBooking(next, b.id, (cur) => ({ sent: { ...cur.sent, reminder2h: true } }));
      next = notifyAll(next, b, both, "reminder_2h", at);
    }
    if (!sent.handoverQuestion && nowMs >= end) {
      next = patchBooking(next, b.id, (cur) => ({ sent: { ...cur.sent, handoverQuestion: true } }));
      next = notifyAll(next, b, both, "handover_question", at);
    }
  }

  return next; // same object as s when nothing changed
}
