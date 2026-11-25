// Lookup helpers used by the screens. They now read from the localStorage store (src/lib/store.ts)
// instead of the hard-coded arrays.
//
// Listings are returned as ListingView (store listing + its slots, sorted, with a derived
// "booked" flag). Bookings are returned as stored.
import { isOpenBooking } from "@/lib/listings";
import { currentUserId, getState, now, type StoreBooking, type StoreListing, type StoreSlot } from "@/lib/store";

export type SlotView = StoreSlot & { booked: boolean };
export type ListingView = StoreListing & { slots: SlotView[] };

function toListing(l: StoreListing): ListingView {
  const s = getState();
  return {
    ...l,
    slots: s.slots
      .filter((x) => x.listingId === l.id)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
      .map((x) => ({ ...x, booked: s.bookings.some((b) => b.slotId === x.id && isOpenBooking(b.status)) })),
  };
}

/** Slots a buyer could still pick: not booked and not in the past (app clock). */
export const freeFutureSlots = (l: ListingView) => l.slots.filter((x) => !x.booked && Date.parse(x.startsAt) > now());

/** Id of the signed-in demo user ("" when signed out, which matches nothing). */
export const me = () => currentUserId() ?? "";

export const allCourses = () => getState().courses;
/** Courses still given (ended ones stay reachable by direct link only). */
export const activeCourses = () => getState().courses.filter((c) => !c.ended);
export const getCourse = (code: string) => getState().courses.find((c) => c.code === code);
export const getBook = (id: string) => getState().books.find((b) => b.id === id);
export const getUser = (id: string) => getState().users.find((u) => u.id === id);
export function getListing(id: string) {
  const l = getState().listings.find((x) => x.id === id);
  return l && toListing(l);
}
export const getBooking = (id: string): StoreBooking | undefined => getState().bookings.find((x) => x.id === id);
export const messagesFor = (bookingId: string) =>
  getState()
    .messages.filter((m) => m.bookingId === bookingId)
    .sort((a, b) => a.sentAt.localeCompare(b.sentAt));

/** A block in either direction between the signed-in user and this user. */
export const blockedWithMe = (userId: string) =>
  getState().blocks.some((b) => (b.blockerId === me() && b.blockedId === userId) || (b.blockerId === userId && b.blockedId === me()));

/** Active listings for browsing. Listings from users blocked in either direction are hidden. */
export const activeListings = () =>
  getState()
    .listings.filter((l) => l.status === "active" && !blockedWithMe(l.sellerId))
    .map(toListing);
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

export function newestListings(limit = 8): ListingView[] {
  return [...activeListings()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

/** All of my listings, newest first, any status. */
export const myListings = () =>
  getState()
    .listings.filter((l) => l.sellerId === me())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toListing);
/** Newest request first. */
const byRequested = (a: StoreBooking, b: StoreBooking) => b.requestedAt.localeCompare(a.requestedAt);
export const myBookingsAsBuyer = () => getState().bookings.filter((b) => b.buyerId === me()).sort(byRequested);
export const myBookingsAsSeller = () =>
  getState()
    .bookings.filter((b) => getState().listings.find((l) => l.id === b.listingId)?.sellerId === me())
    .sort(byRequested);

/** Users the signed-in user has blocked. */
export const myBlockedUserIds = () => getState().blocks.filter((b) => b.blockerId === me()).map((b) => b.blockedId);

/** Simple text search over course code/name and book title/author/ISBN. Ended courses are skipped. */
export function search(q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return { courses: [], books: [] };
  const st = getState();
  return {
    courses: activeCourses().filter((c) => c.code.toLowerCase().includes(s) || c.name.toLowerCase().includes(s)),
    books: st.books.filter(
      (b) => b.title.toLowerCase().includes(s) || b.authors.toLowerCase().includes(s) || b.isbn.includes(s),
    ),
  };
}
