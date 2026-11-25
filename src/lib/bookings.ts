// Booking rules + actions (Part C). Every action checks its own rules and returns an error
// message (string) or null on success, so the UI can't bypass them. Times use the app clock.
import { isOpenBooking } from "@/lib/listings";
import { notify } from "@/lib/notifications";
import {
  BOOK_MIN_LEAD_MS, CANCEL_CUTOFF_MS, decisionDeadlineMs,
} from "@/lib/rules";
import {
  getState, newId, now, nowIso, update, type AppState, type BookingStatus, type HandoverAnswer, type StoreBooking,
} from "@/lib/store";
import { findContactInfo } from "@/lib/validation";

export const MAX_OPEN_BOOKINGS = 3;
export const MESSAGE_MAX = 500;

export const HANDOVER_LABEL: Record<HandoverAnswer, string> = {
  done: "Handover done",
  i_could_not_come: "I could not come",
  other_no_show: "The other person did not show up",
};

/** Status text from the point of view of the buyer or the seller. */
export function bookingStatusLabel(status: BookingStatus, role: "buyer" | "seller") {
  switch (status) {
    case "requested": return role === "seller" ? "Needs your answer" : "Waiting for seller";
    case "accepted": return "Accepted";
    case "declined": return "Declined";
    case "expired": return "Expired (no answer in time)";
    case "cancelled": return "Cancelled";
    case "completed": return "Handover done";
    case "missed": return "Did not happen";
    case "review": return "Sent for review";
  }
}

// ---------- Lookups ----------

export const bookingParts = (b: StoreBooking, s: AppState = getState()) => {
  const slot = s.slots.find((x) => x.id === b.slotId);
  const listing = s.listings.find((x) => x.id === b.listingId);
  return { slot, listing, sellerId: listing?.sellerId ?? "" };
};

export const isBlockedBetween = (a: string, b: string) =>
  getState().blocks.some((x) => (x.blockerId === a && x.blockedId === b) || (x.blockerId === b && x.blockedId === a));

export const openBookingsAsBuyer = (userId: string) =>
  getState().bookings.filter((b) => b.buyerId === userId && isOpenBooking(b.status)).length;

/** Slot start/end in ms, or NaN if the slot is gone. */
const slotTimes = (b: StoreBooking) => {
  const { slot } = bookingParts(b);
  const start = slot ? Date.parse(slot.startsAt) : NaN;
  return { start, end: start + (slot?.durationMin ?? 0) * 60_000 };
};

export const decisionDeadline = (b: StoreBooking) => {
  const { slot } = bookingParts(b);
  return slot ? decisionDeadlineMs(b, slot) : 0;
};

export const canCancel = (b: StoreBooking) => isOpenBooking(b.status) && now() <= slotTimes(b).start - CANCEL_CUTOFF_MS;
/** The handover question opens when the slot has ended. */
export const handoverOpen = (b: StoreBooking) => b.status === "accepted" && now() >= slotTimes(b).end;
/** Messages can be sent while the booking is accepted (the thread opens on accept). */
export const canMessage = (b: StoreBooking) => b.status === "accepted";

/** Why the user can't request this slot right now, or null if they can. */
export function whyCantBook(userId: string, slotId: string): string | null {
  const s = getState();
  const slot = s.slots.find((x) => x.id === slotId);
  const listing = slot && s.listings.find((l) => l.id === slot.listingId);
  if (!slot || !listing) return "This time slot doesn't exist anymore.";
  if (listing.sellerId === userId) return "You can't book your own listing.";
  if (listing.status !== "active") return "This listing is not available.";
  if (isBlockedBetween(userId, listing.sellerId)) return "You can't book with this user.";
  if (s.bookings.some((b) => b.slotId === slotId && isOpenBooking(b.status))) return "Someone else has booked this time.";
  if (s.bookings.some((b) => b.listingId === listing.id && b.buyerId === userId && isOpenBooking(b.status)))
    return "You already have a booking for this listing.";
  if (openBookingsAsBuyer(userId) >= MAX_OPEN_BOOKINGS)
    return `You can have at most ${MAX_OPEN_BOOKINGS} open bookings. Wait for an answer or cancel one first.`;
  // Slot-specific check last, so the listing page can still show the general reasons above.
  if (Date.parse(slot.startsAt) - now() < BOOK_MIN_LEAD_MS) return "Choose a time at least 3 hours from now.";
  return null;
}

// ---------- Actions ----------

const setBooking = (s: AppState, id: string, patch: Partial<StoreBooking>) => ({
  ...s,
  bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
});
const setListingStatus = (s: AppState, listingId: string, status: "active" | "reserved" | "sold", onlyIf?: string) => ({
  ...s,
  listings: s.listings.map((l) => (l.id === listingId && (!onlyIf || l.status === onlyIf) ? { ...l, status } : l)),
});

export function requestBooking(buyerId: string, slotId: string): { ok: true; id: string } | { ok: false; error: string } {
  const why = whyCantBook(buyerId, slotId);
  if (why) return { ok: false, error: why };
  const slot = getState().slots.find((x) => x.id === slotId)!;
  const at = nowIso();
  const booking: StoreBooking = { id: newId("bk"), listingId: slot.listingId, slotId, buyerId, status: "requested", requestedAt: at, handover: {} };
  update((s) => {
    const next = { ...s, bookings: [...s.bookings, booking] };
    return notify(next, booking, bookingParts(booking, next).sellerId, "request_new", at);
  });
  return { ok: true, id: booking.id };
}

/** Finds a booking where the user is the seller and it is still waiting for an answer in time. */
function pendingForSeller(sellerId: string, id: string): StoreBooking | string {
  const b = getState().bookings.find((x) => x.id === id);
  if (!b || bookingParts(b).sellerId !== sellerId) return "Only the seller can answer this request.";
  if (b.status !== "requested") return "This request has already been answered.";
  if (now() >= decisionDeadline(b)) {
    const at = nowIso();
    update((s) => notify(setBooking(s, id, { status: "expired", decidedAt: at }), b, b.buyerId, "request_expired", at));
    return "Too late: the time to answer has passed, so the request expired.";
  }
  return b;
}

/** Accept: listing becomes Reserved, other requests on the listing are declined, the message thread opens. */
export function acceptBooking(sellerId: string, id: string): string | null {
  const b = pendingForSeller(sellerId, id);
  if (typeof b === "string") return b;
  const at = nowIso();
  const others = getState().bookings.filter((x) => x.listingId === b.listingId && x.id !== id && x.status === "requested");
  update((s) => {
    let next = setBooking(s, id, { status: "accepted", decidedAt: at });
    next = notify(next, b, b.buyerId, "request_accepted", at);
    // Other requests on the same listing are declined (and their buyers told).
    for (const o of others) {
      next = setBooking(next, o.id, { status: "declined", decidedAt: at });
      next = notify(next, o, o.buyerId, "request_declined", at);
    }
    return setListingStatus(next, b.listingId, "reserved");
  });
  return null;
}

export function declineBooking(sellerId: string, id: string): string | null {
  const b = pendingForSeller(sellerId, id);
  if (typeof b === "string") return b;
  const at = nowIso();
  update((s) => notify(setBooking(s, id, { status: "declined", decidedAt: at }), b, b.buyerId, "request_declined", at));
  return null;
}

/** Buyer or seller cancels up to 2 hours before. An accepted booking frees the listing again. */
export function cancelBooking(userId: string, id: string): string | null {
  const b = getState().bookings.find((x) => x.id === id);
  if (!b || (b.buyerId !== userId && bookingParts(b).sellerId !== userId)) return "This isn't your booking.";
  if (!isOpenBooking(b.status)) return "This booking can't be cancelled anymore.";
  if (b.status === "requested" && b.buyerId !== userId) return "Decline the request instead.";
  if (!canCancel(b)) return "Bookings can only be cancelled up to 2 hours before the meeting.";
  update((s) => cancelInState(s, b, userId, nowIso()));
  return null;
}

/**
 * Cancels an open booking inside a state transform (no time check: callers decide).
 * Frees a Reserved listing and tells the other person. Also used when blocking someone.
 */
export function cancelInState(s: AppState, b: StoreBooking, byUserId: string, at: string): AppState {
  let next = setBooking(s, b.id, { status: "cancelled", cancelledBy: byUserId, decidedAt: at });
  if (b.status === "accepted") next = setListingStatus(next, b.listingId, "active", "reserved");
  const otherId = byUserId === b.buyerId ? bookingParts(b, s).sellerId : b.buyerId;
  return notify(next, b, otherId, "booking_cancelled", at);
}

/**
 * Post-meeting answer. Outcome:
 * - any "The other person did not show up" -> Sent for review (right away)
 * - both "Handover done" -> Completed, listing Sold
 * - both "I could not come" -> Did not happen, listing Active again
 * - any other mix of two answers -> Sent for review (conflicting)
 */
export function answerHandover(userId: string, id: string, answer: HandoverAnswer): string | null {
  const b = getState().bookings.find((x) => x.id === id);
  if (!b) return "Booking not found.";
  const sellerId = bookingParts(b).sellerId;
  if (userId !== b.buyerId && userId !== sellerId) return "This isn't your booking.";
  if (!handoverOpen(b)) return "You can answer after the meeting time.";
  if (b.handover[userId]) return "You have already answered.";

  const handover = { ...b.handover, [userId]: answer };
  const answers = [handover[b.buyerId], handover[sellerId]];
  let status: BookingStatus = "accepted";
  if (answers.includes("other_no_show")) status = "review";
  else if (answers[0] && answers[1]) {
    if (answers[0] === "done" && answers[1] === "done") status = "completed";
    else if (answers[0] === "i_could_not_come" && answers[1] === "i_could_not_come") status = "missed";
    else status = "review";
  }

  update((s) => {
    let next = setBooking(s, id, { handover, status });
    if (status === "completed") next = setListingStatus(next, b.listingId, "sold");
    if (status === "missed") next = setListingStatus(next, b.listingId, "active", "reserved");
    return next;
  });
  return null;
}

/** Plain text only: trimmed, 1–500 characters, no emails, phone numbers or links. */
export function checkMessage(body: string): string | null {
  const t = body.trim();
  if (!t) return "Write a message first.";
  if (t.length > MESSAGE_MAX) return `Messages can be at most ${MESSAGE_MAX} characters.`;
  return findContactInfo(t);
}

export function sendMessage(userId: string, bookingId: string, body: string): string | null {
  const b = getState().bookings.find((x) => x.id === bookingId);
  if (!b || (b.buyerId !== userId && bookingParts(b).sellerId !== userId)) return "This isn't your booking.";
  if (!canMessage(b)) return "Messages are open only while the booking is accepted.";
  const err = checkMessage(body);
  if (err) return err;
  const at = nowIso();
  const otherId = userId === b.buyerId ? bookingParts(b).sellerId : b.buyerId;
  update((s) =>
    notify({ ...s, messages: [...s.messages, { id: newId("m"), bookingId, fromId: userId, body: body.trim(), sentAt: at }] }, b, otherId, "new_message", at),
  );
  return null;
}

// ---------- Calendar (.ics) ----------

/** Escapes text for an iCalendar TEXT value (RFC 5545 §3.3.11). */
export const icsEscape = (t: string) =>
  t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

const icsDate = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Folds long lines to 75 characters, as the format requires. */
const fold = (line: string) => line.match(/.{1,74}/g)?.join("\r\n ") ?? line;

export function buildIcs(e: { uid: string; startMs: number; endMs: number; title: string; place: string; description: string }) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Course Book Swap//Prototype//EN",
    "BEGIN:VEVENT",
    `UID:${e.uid}@course-book-swap.invalid`,
    `DTSTAMP:${icsDate(now())}`,
    `DTSTART:${icsDate(e.startMs)}`,
    `DTEND:${icsDate(e.endMs)}`,
    `SUMMARY:${icsEscape(e.title)}`,
    `LOCATION:${icsEscape(e.place)}`,
    `DESCRIPTION:${icsEscape(e.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(fold)
    .join("\r\n");
}
