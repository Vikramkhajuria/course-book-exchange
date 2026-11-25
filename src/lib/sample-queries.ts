// Small lookup helpers over the hard-coded sample data (step 1 only).
import { books, bookings, courses, listings, users, CURRENT_USER_ID, type Listing } from "@/data/sample";

export const getCourse = (code: string) => courses.find((c) => c.code === code);
export const getBook = (id: string) => books.find((b) => b.id === id);
export const getUser = (id: string) => users.find((u) => u.id === id);
export const getListing = (id: string) => listings.find((l) => l.id === id);
export const getBooking = (id: string) => bookings.find((b) => b.id === id);

export const activeListings = () => listings.filter((l) => l.status === "active");
export const listingsForCourse = (code: string) => activeListings().filter((l) => l.courseCode === code);
export const listingsForBook = (bookId: string) => activeListings().filter((l) => l.bookId === bookId);
export const booksForCourse = (code: string) => books.filter((b) => b.courseCodes.includes(code));

/** Popular courses = courses with the most active listings. */
export function popularCourses(limit = 6) {
  return courses
    .map((c) => ({ course: c, count: listingsForCourse(c.code).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count || a.course.code.localeCompare(b.course.code))
    .slice(0, limit);
}

export function newestListings(limit = 8): Listing[] {
  return [...activeListings()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

export const myListings = () => listings.filter((l) => l.sellerId === CURRENT_USER_ID);
export const myBookingsAsBuyer = () => bookings.filter((b) => b.buyerId === CURRENT_USER_ID);
export const myBookingsAsSeller = () =>
  bookings.filter((b) => getListing(b.listingId)?.sellerId === CURRENT_USER_ID);

/** Simple text search over course code/name and book title/author/ISBN. */
export function search(q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return { courses: [], books: [] };
  return {
    courses: courses.filter((c) => c.code.toLowerCase().includes(s) || c.name.toLowerCase().includes(s)),
    books: books.filter(
      (b) => b.title.toLowerCase().includes(s) || b.authors.toLowerCase().includes(s) || b.isbn.includes(s),
    ),
  };
}
