#!/usr/bin/env node
// Syncs HKR courses and their literature lists into src/data/hkr-courses.json.
//
// Source: HKR's public course sitemap + JSON API (no login). Node 20+ built-in fetch, no dependencies.
// Usage:  node scripts/sync-hkr.mjs [--limit N]
//
// Rules:
// - Only courses with at least one literature entry are added.
// - Courses already in the file are never deleted. A course no longer in the sitemap is kept
//   with ended: true. A course that failed to fetch, or now has no books, keeps its old entry.
// - If fewer than 50% of the processed codes could be fetched, the script exits with an error
//   and leaves the existing file untouched.
// - generatedAt only changes when the course data changes, so an unchanged sync produces no diff.

import { readFile, rename, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SITEMAP_URL = "https://www.hkr.se/sitemapCourses.xml";
const courseUrl = (code) =>
  `https://www.hkr.se/api/Education/GetCourse?courseCode=${encodeURIComponent(code)}&coursePageType=Literature&cultureInfoName=sv&version=1`;
const USER_AGENT = "CourseBookSwap-student-project";
const PAUSE_MS = 300; // between course requests, to be polite to hkr.se
const TIMEOUT_MS = 15_000;
const RETRIES = 2; // so up to 3 attempts per request
const MIN_SUCCESS_RATE = 0.5;

const OUT_FILE = resolve(dirname(fileURLToPath(import.meta.url)), "../src/data/hkr-courses.json");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Trimmed plain string (numbers become strings, null/objects become ""). Collapses inner whitespace. */
const str = (v) =>
  typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim() : "";

function parseArgs(argv) {
  const i = argv.indexOf("--limit");
  if (i === -1) return { limit: Infinity };
  const n = Number(argv[i + 1]);
  if (!Number.isInteger(n) || n < 1) {
    console.error("--limit needs a positive whole number, e.g. --limit 20");
    process.exit(2);
  }
  return { limit: n };
}

/** GET with timeout and retries. Returns the Response, or throws after the last attempt. */
async function fetchWithRetry(url) {
  let lastError;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json, application/xml;q=0.9, */*;q=0.8",
        },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < RETRIES) await sleep(1000 * (attempt + 1)); // simple backoff: 1 s, 2 s
    }
  }
  throw lastError;
}

/** Unique course codes from the sitemap: <loc> URLs containing /kurs/, last path segment. */
async function fetchCourseCodes() {
  const xml = await (await fetchWithRetry(SITEMAP_URL)).text();
  const codes = new Set();
  for (const [, loc] of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    const m = /\/kurs\/([A-Za-z0-9]+)\/?(?:[?#].*)?$/.exec(loc);
    if (m) codes.add(m[1].toUpperCase());
  }
  return [...codes];
}

/** One course from the API, mapped to our shape. Returns null if the response isn't a course. */
async function fetchCourse(code) {
  const data = await (await fetchWithRetry(courseUrl(code))).json();
  if (!data || typeof data !== "object" || !str(data.kurskod)) return null;
  const books = (Array.isArray(data.litteratur) ? data.litteratur : [])
    .map((b) => ({
      title: str(b?.titel),
      authors: str(b?.forfattare),
      year: str(b?.ar),
      isbn: str(b?.isbn),
      publisher: str(b?.forlag),
      edition: str(b?.upplaga),
    }))
    .filter((b) => b.title !== "");
  return {
    code: str(data.kurskod).toUpperCase(),
    name: str(data.namn),
    credits: str(data.poang),
    level: str(data.niva),
    // avslutad may be missing/null (still running) or a value meaning the course has ended.
    ended: data.avslutad != null && data.avslutad !== false && data.avslutad !== "",
    replacedBy: str(data.replacementCourseCode),
    books,
  };
}

async function readPrevious() {
  try {
    const json = JSON.parse(await readFile(OUT_FILE, "utf8"));
    return Array.isArray(json?.courses) ? json : { generatedAt: null, courses: [] };
  } catch (err) {
    if (err.code === "ENOENT") return { generatedAt: null, courses: [] };
    throw new Error(`Could not read existing ${OUT_FILE}: ${err.message}`);
  }
}

async function main() {
  const { limit } = parseArgs(process.argv.slice(2));
  const previous = await readPrevious();

  const allCodes = await fetchCourseCodes();
  if (allCodes.length === 0)
    throw new Error("No course codes found in the sitemap. Not touching the file.");
  const onSite = new Set(allCodes);
  const codes = allCodes.slice(0, limit);
  console.log(
    `Sitemap: ${allCodes.length} course codes${Number.isFinite(limit) ? `, processing the first ${codes.length} (--limit)` : ""}.`,
  );

  const fetched = new Map(); // code -> course (only those with books)
  let ok = 0;
  const failed = [];
  for (const [i, code] of codes.entries()) {
    if (i > 0) await sleep(PAUSE_MS);
    try {
      const course = await fetchCourse(code);
      if (!course) throw new Error("not a course response");
      ok++;
      if (course.books.length > 0) fetched.set(course.code, course);
    } catch (err) {
      failed.push(`${code} (${err.message})`);
    }
    if ((i + 1) % 50 === 0) console.log(`  ${i + 1}/${codes.length}...`);
  }

  // Safety: don't overwrite good data with a mostly failed run.
  if (ok < codes.length * MIN_SUCCESS_RATE) {
    console.error(
      `Only ${ok} of ${codes.length} courses could be fetched (< 50%). Keeping the existing file.`,
    );
    if (failed.length) console.error(`First failures: ${failed.slice(0, 5).join(", ")}`);
    process.exit(1);
  }

  // Merge: start from the previous file (never delete), then apply fresh data.
  const merged = new Map(previous.courses.map((c) => [c.code, c]));
  for (const [code, course] of fetched) merged.set(code, course);
  for (const [code, course] of merged) {
    if (!onSite.has(code) && !course.ended) merged.set(code, { ...course, ended: true });
  }
  const courses = [...merged.values()].sort((a, b) => a.code.localeCompare(b.code));

  const changed = JSON.stringify(courses) !== JSON.stringify(previous.courses);
  const output = {
    generatedAt: changed || !previous.generatedAt ? new Date().toISOString() : previous.generatedAt,
    courses,
  };

  if (changed || !previous.generatedAt) {
    // Write to a temp file first, then rename, so a crash never leaves a half-written file.
    await mkdir(dirname(OUT_FILE), { recursive: true });
    const tmp = `${OUT_FILE}.tmp`;
    await writeFile(tmp, `${JSON.stringify(output, null, 2)}\n`, "utf8");
    await rename(tmp, OUT_FILE);
  }

  console.log("\nSummary");
  console.log(`  Codes found:   ${allCodes.length}`);
  console.log(`  Processed:     ${codes.length}`);
  console.log(`  Fetched:       ${ok}`);
  console.log(`  With books:    ${fetched.size}`);
  console.log(
    `  Failed:        ${failed.length}${failed.length ? ` (e.g. ${failed.slice(0, 3).join(", ")})` : ""}`,
  );
  console.log(`  Ended in file: ${courses.filter((c) => c.ended).length}`);
  console.log(
    `  Courses in file: ${courses.length}${changed ? "" : " (no changes, file not rewritten)"}`,
  );
}

main().catch((err) => {
  console.error(`sync-hkr failed: ${err.message}`);
  process.exit(1);
});
