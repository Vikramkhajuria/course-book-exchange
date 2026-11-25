// Time-based rules, applied to the whole state at the app clock's time (store.now()).
// Pure function: returns the same object when nothing changed, so callers can skip saving.
// Part C adds booking expiry/handover rules here; Part D's fast-forward calls this too.
import type { AppState } from "@/lib/store";

const DAY_MS = 24 * 60 * 60 * 1000;

/** An Active listing expires this long after it was published or renewed. */
export const LISTING_LIFETIME_DAYS = 30;
export const LISTING_LIFETIME_MS = LISTING_LIFETIME_DAYS * DAY_MS;

export function applyTimeRules(s: AppState, nowMs: number): AppState {
  let changed = false;
  const listings = s.listings.map((l) => {
    if (l.status === "active" && Date.parse(l.expiresAt) <= nowMs) {
      changed = true;
      return { ...l, status: "expired" as const };
    }
    return l;
  });
  return changed ? { ...s, listings } : s;
}
