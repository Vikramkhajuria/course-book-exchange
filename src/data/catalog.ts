// Course + book catalogue for the app, built from the HKR sync output (src/data/hkr-courses.json,
// see scripts/sync-hkr.mjs). Falls back to the hand-written sample data if the JSON is missing,
// empty, or has no usable courses.
//
// Filters (Part F):
// - A literature entry counts as a *book* if it has an ISBN or an edition and a title under 120 chars
//   (this drops most journal articles and book chapters).
// - Courses without such books are skipped.
// - At most 150 active courses, sorted by name. Ended courses with books are kept on top of that,
//   so old links still work, but they are hidden from search and the sell flow.
import * as sample from "@/data/sample";

export type Course = sample.Course & { ended?: boolean };
export type Book = sample.Book;

export type HkrBook = { title: string; authors: string; year: string; isbn: string; publisher: string; edition: string };
export type HkrCourse = { code: string; name: string; credits: string; level: string; ended: boolean; replacedBy: string; books: HkrBook[] };

export const MAX_COURSES = 150;
const MAX_TITLE = 120;

// import.meta.glob (Vite) returns {} instead of failing the build when the file doesn't exist.
const files = import.meta.glob<{ courses?: HkrCourse[] }>("./hkr-courses.json", { eager: true, import: "default" });
const hkrCourses: HkrCourse[] = Array.isArray(files["./hkr-courses.json"]?.courses) ? files["./hkr-courses.json"].courses : [];

const isBookLike = (b: HkrBook) => (b.isbn.trim() !== "" || b.edition.trim() !== "") && b.title.trim() !== "" && b.title.length < MAX_TITLE;

/** "7,5 hp" -> 7.5 */
const parseCredits = (s: string) => {
  const n = Number.parseFloat(s.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

/** "3" -> "3rd"; other edition texts are kept as written. */
function editionLabel(e: string) {
  const t = e.trim();
  if (!/^\d+$/.test(t)) return t;
  const n = Number(t);
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}

/** Small stable hash for ids of books without an ISBN. */
function hash(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** The same book can be on several courses: one id per ISBN (or per title + edition when there is none). */
const bookKey = (b: HkrBook) => {
  const isbn = b.isbn.replace(/[^0-9Xx]/g, "").toUpperCase();
  return isbn ? `isbn-${isbn}` : `b-${hash(`${b.title.toLowerCase()}|${b.edition.toLowerCase()}`)}`;
};

/** HKR sync data -> app courses and books. Returns null when nothing usable is left (caller falls back). */
export function buildCatalog(hkr: HkrCourse[]): { courses: Course[]; books: Book[] } | null {
  const usable = hkr
    .map((c) => ({ ...c, books: c.books.filter(isBookLike) }))
    .filter((c) => c.books.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name, "sv"));
  const kept = [...usable.filter((c) => !c.ended).slice(0, MAX_COURSES), ...usable.filter((c) => c.ended)];
  if (kept.length === 0) return null;

  const books = new Map<string, Book>();
  for (const c of kept) {
    for (const b of c.books) {
      const id = bookKey(b);
      const existing = books.get(id);
      if (existing) {
        if (!existing.courseCodes.includes(c.code)) existing.courseCodes.push(c.code);
      } else {
        books.set(id, { id, title: b.title, authors: b.authors, edition: editionLabel(b.edition), isbn: b.isbn, courseCodes: [c.code] });
      }
    }
  }
  return {
    courses: kept.map((c) => ({ code: c.code, name: c.name, credits: parseCredits(c.credits), ...(c.ended ? { ended: true } : {}) })),
    books: [...books.values()],
  };
}

const fromHkr = buildCatalog(hkrCourses);

/** True when the app runs on real HKR data, false when it fell back to sample.ts. */
export const USING_HKR_DATA = fromHkr != null;
export const catalogCourses: Course[] = fromHkr?.courses ?? sample.courses;
export const catalogBooks: Book[] = fromHkr?.books ?? sample.books;
