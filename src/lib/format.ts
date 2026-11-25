// Formatting helpers. Times are stored in UTC and always shown in Europe/Stockholm.
const TZ = "Europe/Stockholm";

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short" }).format(new Date(iso));
}

/** "14:00–14:30" in Stockholm time. */
export function formatTimeRange(iso: string, minutes: number) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
  const start = Date.parse(iso);
  return `${f.format(start)}–${f.format(start + minutes * 60_000)}`;
}

/** How far Stockholm's clock is ahead of UTC at a given moment (1 or 2 hours, depending on DST). */
function stockholmOffsetMs(utcMs: number) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) - utcMs;
}

/** Stockholm wall-clock date ("2026-11-27") + time ("14:00") -> UTC ISO string, or null if malformed. */
export function stockholmToUtcIso(date: string, time: string): string | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !t) return null;
  const wall = Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(t[1]), Number(t[2]));
  if (Number.isNaN(wall)) return null;
  // Guess with the offset at the wall time, then correct once (handles DST changes).
  const first = wall - stockholmOffsetMs(wall);
  return new Date(wall - stockholmOffsetMs(first)).toISOString();
}

/** Stockholm calendar date ("YYYY-MM-DD") for a moment, e.g. for <input type="date" min>. */
export function stockholmDateInput(utcMs: number) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(utcMs);
}

/** "Authors · 3rd ed." — leaves out parts HKR doesn't list (some books have no edition). */
export const bookMeta = (authors: string | undefined, edition: string | undefined) =>
  [authors, edition ? `${edition} ed.` : ""].filter(Boolean).join(" · ");

/** Price label. No payments in the app: money is handled in person. */
export const formatPrice = (sek: number | null) => (sek == null ? "Free" : `${sek} kr`);
