// Lookup helpers used by the screens. They now read from the localStorage store (src/lib/store.ts)
// instead of the hard-coded arrays.
//
// Part A keeps the old return shapes (Listing with embedded slots, Booking with embedded messages)
// so the existing screens work unchanged. Later parts move screens to the store types directly.
import type { Booking, Listing } from "@/data/sample";
import { currentUserId, getState, type StoreBooking, type StoreListing } from "@/lib/store";

/** Booking statuses that keep a slot taken. */
const OPEN_BOOKING = new Set(["requested", "accepted"]);

/** Store listing -> old screen shape, with slots and a derived "booked" flag. */
function toListing(l: StoreListing): Listing {
  const s = getState();
  return {
    id: l.id,
    bookId: l.bookId,
    courseCode: l.courseCode,
    sellerId: l.sellerId,
    priceSek: l.priceSek,
    condition: l.condition,
    description: l.description,
    createdAt: l.createdAt,
    // Old screens only know active/reserved; sold/expired listings are filtered out of browse views.
    status: l.status === "active" ? "active" : "reserved",
    slots: s.slots
      .filter((x) => x.listingId === l.id)
      .map((x) => ({
        id: x.id,
        startsAt: x.startsAt,
        place: x.place,
        booked: s.bookings.some((b) => b.slotId === x.id && OPEN_BOOKING.has(b.status)),
      })),
  };
}

/** Store booking -> old screen shape (old status names, embedded messages). */
function toBooking(b: StoreBooking): Booking {
  const status = b.status === "accepted" ? "confirmed" : b.status === "requested" ? "pending" : "cancelled";
  return {
    id: b.id,
    listingId: b.listingId,
    slotId: b.slotId,
    buyerId: b.buyerId,
    status,
    messages: getState()
      .messages.filter((m) => m.bookingId === b.id)
      .map(({ id, fromId, body, sentAt }) => ({ id, fromId, body, sentAt })),
  };
}

/** Id of the signed-in demo user ("" when signed out, which matches nothing). */
export const me = () => currentUserId() ?? "";

export const allCourses = () => getState().courses;
export const getCourse = (code: string) => getState().courses.find((c) => c.code === code);
export const getBook = (id: string) => getState().books.find((b) => b.id === id);
export const getUser = (id: string) => getState().users.find((u) => u.id === id);
export function getListing(id: string) {
  const l = getState().listings.find((x) => x.id === id);
  return l && toListing(l);
}
export function getBooking(id: string) {
  const b = getState().bookings.find((x) => x.id === id);
  return b && toBooking(b);
}

export const activeListings = () => getState().listings.filter((l) => l.status === "active").map(toListing);
export const listingsForCourse = (code: string) => activeListings().filter((l) => l.courseCode === code);
export const listingsForBook = (bookId: string) => activeListings().filter((l) => l.bookId === bookId);
export const booksForCourse = (code: string) => getState().books.filter((b) => b.courseCodes.includes(code));

/** Popular courses = courses with the most active listings. */
export function popularCourses(limit = 6) {
  return getState()
    .courses.map((c) => ({ course: c, count: listingsForCourse(c.code).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count || a.course.code.localeCompare(b.course.code))
    .slice(0, limit);
}

export function newestListings(limit = 8): Listing[] {
  return [...activeListings()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

export const myListings = () => getState().listings.filter((l) => l.sellerId === me()).map(toListing);
export const myBookingsAsBuyer = () => getState().bookings.filter((b) => b.buyerId === me()).map(toBooking);
export const myBookingsAsSeller = () =>
  getState()
    .bookings.filter((b) => getState().listings.find((l) => l.id === b.listingId)?.sellerId === me())
    .map(toBooking);

/** Users the signed-in user has blocked. */
export const myBlockedUserIds = () => getState().blocks.filter((b) => b.blockerId === me()).map((b) => b.blockedId);

/** Simple text search over course code/name and book title/author/ISBN. */
export function search(q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return { courses: [], books: [] };
  const st = getState();
  return {
    courses: st.courses.filter((c) => c.code.toLowerCase().includes(s) || c.name.toLowerCase().includes(s)),
    books: st.books.filter(
      (b) => b.title.toLowerCase().includes(s) || b.authors.toLowerCase().includes(s) || b.isbn.includes(s),
    ),
  };
}
