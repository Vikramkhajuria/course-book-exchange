// Demo listings + bookings for the store's seed (used on first load and on "Reset sample data").
//
// With real HKR data, the first 35 sample listings keep everything except the book: same ids,
// sellers, price/free mix, condition, notes, dates and time slots, so the sample bookings
// (bk1-bk4, which point at l3, l5, l9 and l12) still fit. Each listing gets a real book from
// a small set of demo courses (computer science, business, nursing + extras).
// Without HKR data the original sample listings are used unchanged.
import { catalogBooks, catalogCourses, USING_HKR_DATA, type Book, type Course } from "@/data/catalog";
import * as sample from "@/data/sample";

export const SEED_LISTING_COUNT = 35;
const MIN_DEMO_COURSES = 6;
const MAX_DEMO_COURSES = 8;

/** Preferred demo courses (when present in the data), in this order. */
const PREFERRED = [
  "DA556C", // Programmering i Java
  "VE8673", // Examensarbete i omvårdnad ...
  "FE6960", // Digital Marknadsföring
  "DA557B", // Programmering i Python
  "OM8714", // Etik och människosyn inom hälso- och sjukvård ...
  "IT6048", // Business Intelligence
  "DT555B", // Programmering i C
  "PA1251", // Personalekonomi
];
/** Fallbacks by course name if the preferred codes disappear from HKR's site. */
const SUBJECTS = [
  /program|mjukvar|software|webb|data|maskininlärning/i, // computer science
  /ekonomi|företag|marknad|redovisning|finans|business/i, // business
  /omvårdnad|sjukskötersk|nursing|vård/i, // nursing
];

function pickDemoCourses(courses: Course[], books: Book[]): Course[] {
  const active = courses.filter((c) => !c.ended);
  const bookCount = (c: Course) => books.filter((b) => b.courseCodes.includes(c.code)).length;
  const picked: Course[] = [];
  const add = (c: Course | undefined) => {
    if (c && !picked.includes(c) && picked.length < MAX_DEMO_COURSES) picked.push(c);
  };
  for (const code of PREFERRED) add(active.find((c) => c.code === code));
  // Make sure each subject is covered, then top up with the courses that have the most books.
  for (const re of SUBJECTS) if (!picked.some((c) => re.test(c.name))) add(active.find((c) => re.test(c.name)));
  for (const c of [...active].sort((a, b) => bookCount(b) - bookCount(a))) {
    if (picked.length >= MIN_DEMO_COURSES) break;
    add(c);
  }
  return picked;
}

export type SeedData = { listings: sample.Listing[]; bookings: sample.Booking[]; demoCourses: Course[] };

export function buildSeedListings(): SeedData {
  if (!USING_HKR_DATA) return { listings: sample.listings, bookings: sample.bookings, demoCourses: [] };

  const demoCourses = pickDemoCourses(catalogCourses, catalogBooks);
  const booksOf = (c: Course) => catalogBooks.filter((b) => b.courseCodes.includes(c.code));
  const [first] = demoCourses;
  if (!first) return { listings: sample.listings, bookings: sample.bookings, demoCourses: [] };
  // The last 5 listings share one book (from a course with several books), so the price hint
  // (needs 3+ other priced listings of the same book) can be demoed.
  const hintCourse = demoCourses.find((c) => booksOf(c).length >= 3) ?? first;

  const listings = sample.listings.slice(0, SEED_LISTING_COUNT).map((l, i) => {
    const shared = i >= SEED_LISTING_COUNT - 5;
    const course = shared ? hintCourse : demoCourses[i % demoCourses.length]!;
    const courseBooks = booksOf(course);
    const book = shared ? courseBooks[0]! : courseBooks[Math.floor(i / demoCourses.length) % courseBooks.length]!;
    return { ...l, bookId: book.id, courseCode: course.code };
  });

  // Keep only bookings whose listing still exists (all four sample bookings do).
  const ids = new Set(listings.map((l) => l.id));
  return { listings, bookings: sample.bookings.filter((b) => ids.has(b.listingId)), demoCourses };
}
