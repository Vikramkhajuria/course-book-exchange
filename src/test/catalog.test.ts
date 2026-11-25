import { describe, expect, it } from "vitest";
import { buildCatalog, catalogBooks, catalogCourses, MAX_COURSES, USING_HKR_DATA, type HkrCourse } from "@/data/catalog";
import { buildSeedListings, SEED_LISTING_COUNT } from "@/data/seed";
import { getState, resetSampleData, update } from "@/lib/store";
import { search } from "@/lib/sample-queries";

const course = (code: string, name: string, books: Partial<HkrCourse["books"][number]>[], ended = false): HkrCourse => ({
  code, name, credits: "7,5 hp", level: "Grundnivå", ended, replacedBy: "",
  books: books.map((b) => ({ title: "", authors: "", year: "", isbn: "", publisher: "", edition: "", ...b })),
});

describe("buildCatalog filters", () => {
  it("keeps only book-like entries and courses that have them", () => {
    const res = buildCatalog([
      course("A1", "Beta", [{ title: "Real book", isbn: "978-91-1" }, { title: "Journal article" }, { title: "x".repeat(120), edition: "2" }]),
      course("A2", "Alpha", [{ title: "Only an article" }]),
      course("A3", "Gamma", [{ title: "Book two", edition: "3" }], true),
    ])!;
    expect(res.courses.map((c) => c.code)).toEqual(["A1", "A3"]); // A2 has no books; ended A3 kept after active ones
    expect(res.courses[0]).toMatchObject({ name: "Beta", credits: 7.5 });
    expect(res.courses[1]?.ended).toBe(true);
    expect(res.books.map((b) => b.title)).toEqual(["Real book", "Book two"]);
    expect(res.books[1]?.edition).toBe("3rd");
  });

  it("caps active courses at 150 sorted by name and merges shared books", () => {
    const many = Array.from({ length: 200 }, (_, i) => course(`C${i}`, `Course ${String(i).padStart(3, "0")}`, [{ title: "Shared", isbn: "1234" }]));
    const res = buildCatalog(many)!;
    expect(res.courses).toHaveLength(MAX_COURSES);
    expect(res.courses[0]?.name).toBe("Course 000");
    expect(res.books).toHaveLength(1);
    expect(res.books[0]?.courseCodes).toHaveLength(MAX_COURSES);
  });

  it("returns null for empty data, so the app falls back to sample.ts", () => {
    expect(buildCatalog([])).toBeNull();
    expect(buildCatalog([course("X", "No books", [{ title: "article" }])])).toBeNull();
  });
});

describe("app catalogue and seed (real HKR data)", () => {
  it("uses the HKR JSON", () => {
    expect(USING_HKR_DATA).toBe(true);
    expect(catalogCourses.filter((c) => !c.ended).length).toBeLessThanOrEqual(MAX_COURSES);
  });

  it(`has ${SEED_LISTING_COUNT} demo listings on real books over 6+ courses incl. CS, business, nursing`, () => {
    const { listings, bookings, demoCourses } = buildSeedListings();
    expect(listings).toHaveLength(SEED_LISTING_COUNT);
    const codes = new Set(listings.map((l) => l.courseCode));
    expect(codes.size).toBeGreaterThanOrEqual(6);
    for (const l of listings) {
      const book = catalogBooks.find((b) => b.id === l.bookId);
      expect(book?.courseCodes).toContain(l.courseCode);
    }
    const names = demoCourses.map((c) => c.name).join(" | ");
    expect(names).toMatch(/program/i);
    expect(names).toMatch(/marknad|ekonomi|business/i);
    expect(names).toMatch(/omvårdnad|vård/i);
    expect(listings.filter((l) => l.priceSek == null).length).toBeGreaterThan(5); // free/price mix kept
    expect(bookings.map((b) => b.id)).toEqual(["bk1", "bk2", "bk3", "bk4"]);
  });

  it("Reset sample data rebuilds the demo listings", () => {
    resetSampleData();
    const before = getState().listings.map((l) => `${l.id}:${l.bookId}`);
    update((s) => ({ ...s, listings: [] }));
    resetSampleData();
    expect(getState().listings.map((l) => `${l.id}:${l.bookId}`)).toEqual(before);
  });

  it("search skips ended courses", () => {
    resetSampleData();
    const c = getState().courses[0]!;
    expect(search(c.code).courses).toHaveLength(1);
    update((s) => ({ ...s, courses: s.courses.map((x) => (x.code === c.code ? { ...x, ended: true } : x)) }));
    expect(search(c.code).courses).toHaveLength(0);
  });
});
