// Builds in-app notifications and the matching *simulated* emails (nothing is ever sent).
// Pure state transforms with type-only store imports, so rules.ts can use them without an
// import cycle. Texts name the book, the slot time and place in Stockholm time, and only the
// other person's nickname (never an email address or real name).
import { formatDateTime, formatTimeRange } from "@/lib/format";
import type { AppState, StoreBooking, StoreNotification } from "@/lib/store";

export type NotifyKind =
  | "request_new" // to seller (email)
  | "request_accepted" // to buyer (email)
  | "request_declined" // to buyer (email)
  | "request_expired" // to buyer (email)
  | "reminder_24h" // to both (email)
  | "reminder_2h" // to both (email)
  | "handover_question" // to both (email)
  | "booking_cancelled" // to the other person (in-app only)
  | "new_message"; // to the other person (in-app only)

const localId = () => `n-${Math.random().toString(36).slice(2, 10)}`;
const SIGNATURE = "\n\nCourse Book Swap\n(Prototype: this email was not really sent.)";

/** Builds the notification for one recipient and appends it to the state. */
export function notify(s: AppState, booking: StoreBooking, recipientId: string, kind: NotifyKind, at: string): AppState {
  const listing = s.listings.find((l) => l.id === booking.listingId);
  const slot = s.slots.find((x) => x.id === booking.slotId);
  const title = s.books.find((b) => b.id === listing?.bookId)?.title ?? "a course book";
  const sellerId = listing?.sellerId ?? "";
  const otherId = recipientId === booking.buyerId ? sellerId : booking.buyerId;
  const other = s.users.find((u) => u.id === otherId)?.nickname ?? "The other student";
  const me = s.users.find((u) => u.id === recipientId)?.nickname ?? "there";
  const when = slot ? `${formatDateTime(slot.startsAt)}, ${formatTimeRange(slot.startsAt, slot.durationMin)} (Stockholm time)` : "the agreed time";
  const place = slot?.place ?? "the agreed place";
  const details = `\n\nBook: ${title}\nTime: ${when}\nPlace: ${place}\nWith: ${other}`;

  // [in-app title, in-app body, email subject or null (in-app only), email intro]
  const texts: Record<NotifyKind, [string, string, string | null, string]> = {
    request_new: [
      "New booking request",
      `${other} wants to meet about "${title}" on ${when}.`,
      `New request: ${title}`,
      `${other} would like to meet you to get your book. Please accept or decline in the app within 24 hours (at the latest 1 hour before the meeting), otherwise the request expires.`,
    ],
    request_accepted: [
      "Request accepted",
      `${other} accepted. Meet on ${when} at ${place}.`,
      `Accepted: ${title}`,
      `${other} accepted your request. You can now send messages in the app. Remember to pay in person, never in advance.`,
    ],
    request_declined: [
      "Request declined",
      `${other} declined your request for "${title}".`,
      `Declined: ${title}`,
      `${other} declined your request. You can look for another time or another copy in the app.`,
    ],
    request_expired: [
      "Request expired",
      `${other} did not answer in time, so your request for "${title}" expired.`,
      `Expired: ${title}`,
      `${other} did not answer your request in time, so it has expired. You can request another time in the app.`,
    ],
    reminder_24h: [
      "Meeting within 24 hours",
      `You meet ${other} on ${when} at ${place}.`,
      `Reminder: meeting about ${title}`,
      "This is a reminder that your meeting is less than 24 hours away. Can't come? Cancel in the app at least 2 hours before.",
    ],
    reminder_2h: [
      "Meeting in 2 hours",
      `You meet ${other} on ${when} at ${place}.`,
      `Soon: meeting about ${title}`,
      "Your meeting starts in about 2 hours. Meet in a public place and look through the book before paying.",
    ],
    handover_question: [
      "Did the handover happen?",
      `Tell us how the meeting with ${other} went.`,
      `How did it go? ${title}`,
      'Your meeting time has passed. Please answer in the app: "Handover done", "I could not come" or "The other person did not show up".',
    ],
    booking_cancelled: ["Booking cancelled", `The booking for "${title}" on ${when} was cancelled.`, null, ""],
    new_message: ["New message", `${other} sent you a message about "${title}".`, null, ""],
  };
  const [t, body, subject, intro] = texts[kind];

  const n: StoreNotification = {
    id: localId(),
    userId: recipientId,
    kind,
    title: t,
    body,
    createdAt: at,
    read: false,
    bookingId: booking.id,
    ...(subject ? { email: { subject, body: `Hi ${me},\n\n${intro}${details}${SIGNATURE}` } } : {}),
  };
  return { ...s, notifications: [...s.notifications, n] };
}

/** Notifies several recipients. */
export const notifyAll = (s: AppState, b: StoreBooking, ids: string[], kind: NotifyKind, at: string) =>
  ids.reduce((acc, id) => notify(acc, b, id, kind, at), s);
