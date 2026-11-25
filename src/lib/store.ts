// Prototype store: all app state lives in the browser (localStorage). No backend, no network.
// Seeded from real HKR courses/books (src/data/catalog.ts) + demo listings (src/data/seed.ts),
// falling back to src/data/sample.ts. React components read it with useStore(); writes go through
// update(), which saves to localStorage and notifies subscribers.
//
// SSR note: the server and the first client render both use fresh seed data, so hydration
// matches. hydrateStore() (called once after mount in __root.tsx) then loads the saved state.

import { useSyncExternalStore } from "react";
import * as sample from "@/data/sample";
import { catalogBooks, catalogCourses, type Course } from "@/data/catalog";
import { buildSeedListings } from "@/data/seed";
import { applyTimeRules, LISTING_LIFETIME_MS } from "@/lib/rules";

// ---------- Types ----------

export type ListingStatus = "active" | "reserved" | "sold" | "expired";
export type BookingStatus =
  | "requested" // waiting for the seller
  | "accepted"
  | "declined"
  | "expired" // seller did not answer in time
  | "cancelled"
  | "completed" // both said "Handover done"
  | "missed" // both said "I could not come"
  | "review"; // a no-show claim or conflicting answers
export type HandoverAnswer = "done" | "i_could_not_come" | "other_no_show";

export type StoreUser = {
  id: string;
  /** Empty until the user picks one on /welcome. */
  nickname: string;
  /** Simulated HKR address. Never shown to other users. */
  email: string;
  program?: string;
};
export type StoreListing = {
  id: string;
  bookId: string;
  courseCode: string;
  sellerId: string;
  /** null = free */
  priceSek: number | null;
  negotiable: boolean;
  condition: string;
  /** Notes / highlights about the copy. */
  description: string;
  /** Edition the seller owns (may differ from the course edition). */
  editionOwned: string;
  /** Optional free-text note, max 300 chars (validated in Part B). */
  note: string;
  createdAt: string;
  /** An Active listing turns Expired at this time (see rules.ts). Renewing moves it forward. */
  expiresAt: string;
  status: ListingStatus;
};
export type StoreSlot = {
  id: string;
  listingId: string;
  startsAt: string; // UTC ISO
  durationMin: 15 | 30;
  place: string;
};
export type StoreBooking = {
  id: string;
  listingId: string;
  slotId: string;
  buyerId: string;
  status: BookingStatus;
  requestedAt: string;
  decidedAt?: string;
  /** Who cancelled (buyer or seller), when status is "cancelled". */
  cancelledBy?: string;
  /** Post-meeting answers, keyed by user id. */
  handover: Record<string, HandoverAnswer>;
  /** Timed messages already sent for this booking (so each is sent once). */
  sent?: { reminder24h?: boolean; reminder2h?: boolean; handoverQuestion?: boolean };
};
export type StoreMessage = { id: string; bookingId: string; fromId: string; body: string; sentAt: string };
export type StoreNotification = {
  id: string;
  /** Recipient. */
  userId: string;
  /** Event type, e.g. "request_new" (see notifications.ts). */
  kind: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  /** Set when this notification also stands for a (simulated) email. */
  email?: { subject: string; body: string };
  bookingId?: string;
};
export type StoreReport = {
  id: string;
  reporterId: string;
  targetType: "listing" | "profile";
  targetId: string;
  reason: string;
  details: string;
  createdAt: string;
};
export type StoreBlock = { blockerId: string; blockedId: string; createdAt: string };

export type AppState = {
  /** Bump when the shape changes; old saved data is then replaced by fresh seed data. */
  version: number;
  /** When this data set was seeded. Changes on "Reset sample data" (used to refresh screens). */
  seededAt: string;
  /** Added to the real clock. Used by now() for all time rules (see Part D fast-forward). */
  clockOffsetMs: number;
  currentUserId: string | null;
  users: StoreUser[];
  courses: Course[];
  books: sample.Book[];
  listings: StoreListing[];
  slots: StoreSlot[];
  bookings: StoreBooking[];
  messages: StoreMessage[];
  notifications: StoreNotification[];
  reports: StoreReport[];
  blocks: StoreBlock[];
};

// ---------- Seed ----------

const STORAGE_KEY = "course-book-swap:prototype";
// 2: listings got expiresAt. 3: booking rules (fresh request time in seed). 4: notifications.
// 5: real HKR courses/books and regenerated demo listings.
const VERSION = 5;

/** The sample data is written around this moment; a fresh seed starts the app clock here. */
export const SAMPLE_NOW = "2026-11-25T13:00:00Z";

/** The three demo accounts offered on the login page and in the demo panel. */
export const DEMO_USER_IDS = ["u-anna", "u-omar", "u-sofia"] as const;
const programs: Record<string, string> = { "u-anna": "Computer Science", "u-omar": "Business", "u-sofia": "Nursing" };

const legacyStatus: Record<sample.Booking["status"], BookingStatus> = {
  confirmed: "accepted",
  pending: "requested",
  cancelled: "cancelled",
};

/**
 * Builds a fresh state: courses/books from the HKR catalogue (src/data/catalog.ts, falls back to
 * sample.ts), demo listings + bookings from src/data/seed.ts, users from sample.ts.
 * Deep copies so the source arrays are never mutated. Also used by "Reset sample data".
 */
export function seedState(): AppState {
  const seed = buildSeedListings();
  const bookings: StoreBooking[] = seed.bookings.map((b) => ({
    id: b.id,
    listingId: b.listingId,
    slotId: b.slotId,
    buyerId: b.buyerId,
    status: legacyStatus[b.status],
    // A pending sample request was made 2 hours before the sample moment, so the seller still
    // has time to answer in the demo. Others use their first message time.
    requestedAt:
      b.status === "pending"
        ? new Date(Date.parse(SAMPLE_NOW) - 2 * 3600_000).toISOString()
        : (b.messages[0]?.sentAt ?? "2026-11-24T08:00:00Z"),
    handover: {},
  }));
  // A listing with an accepted booking is Reserved (same rule as Part C).
  const reservedIds = new Set(bookings.filter((b) => b.status === "accepted").map((b) => b.listingId));

  return {
    version: VERSION,
    seededAt: new Date().toISOString(),
    clockOffsetMs: Date.parse(SAMPLE_NOW) - Date.now(),
    currentUserId: null,
    users: sample.users.map((u) => ({
      id: u.id,
      nickname: u.nickname,
      // Clearly fake demo addresses; nothing is ever sent.
      email: `${u.id.slice(2)}.demo@stud.hkr.se`,
      ...(programs[u.id] ? { program: programs[u.id] } : {}),
    })),
    courses: catalogCourses.map((c) => ({ ...c })),
    books: catalogBooks.map((b) => ({ ...b, courseCodes: [...b.courseCodes] })),
    listings: seed.listings.map((l) => ({
      id: l.id,
      bookId: l.bookId,
      courseCode: l.courseCode,
      sellerId: l.sellerId,
      priceSek: l.priceSek,
      negotiable: false,
      condition: l.condition,
      description: l.description,
      editionOwned: catalogBooks.find((b) => b.id === l.bookId)?.edition ?? "",
      note: "",
      createdAt: l.createdAt,
      expiresAt: new Date(Date.parse(l.createdAt) + LISTING_LIFETIME_MS).toISOString(),
      status: reservedIds.has(l.id) ? "reserved" : l.status,
    })),
    // Slots become their own collection. The sample "booked" flag is dropped:
    // a slot is taken only when a real booking points at it.
    slots: seed.listings.flatMap((l) =>
      l.slots.map((s) => ({ id: s.id, listingId: l.id, startsAt: s.startsAt, durationMin: 30 as const, place: s.place })),
    ),
    bookings,
    messages: seed.bookings.flatMap((b) => b.messages.map((m) => ({ ...m, bookingId: b.id }))),
    notifications: [],
    reports: [],
    blocks: sample.blockedUserIds.map((id) => ({ blockerId: "u-anna", blockedId: id, createdAt: "2026-11-20T10:00:00Z" })),
  };
}

// ---------- Store core ----------

let state: AppState = seedState();
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function save() {
  if (!hydrated) return; // never overwrite saved data with seed data before it is loaded
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode): the prototype keeps working in memory.
  }
}

function load(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    // Only accept data written by this exact store version; otherwise start fresh.
    return parsed && parsed.version === VERSION ? (parsed as AppState) : null;
  } catch {
    return null;
  }
}

/** Current state (read-only by convention: always change it through update()). */
export const getState = () => state;
export const isHydrated = () => hydrated;

/** Applies an immutable change, saves it and re-renders subscribers. */
export function update(fn: (s: AppState) => AppState) {
  state = fn(state);
  save();
  emit();
}

/** Loads saved state from localStorage once, after the first client render. */
export function hydrateStore() {
  if (hydrated || typeof window === "undefined") return;
  state = applyTimeRules(load() ?? state, now());
  hydrated = true;
  save();
  emit();
  // Re-check time-based rules (expiry etc.) every 30 seconds of real time.
  window.setInterval(runTimeRules, 30_000);
  // Keep several open tabs in sync.
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    const next = load();
    if (next) {
      state = next;
      emit();
    }
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** React hook: re-renders when the selected value changes. Selectors must return stable values. */
export function useStore<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(state),
  );
}

/** Whole state; a component calling this re-renders on every store change (simple and fine at this size). */
export const useAppState = () => useStore((s) => s);

/** Applies time-based rules (rules.ts) at the app clock's current time. Only saves if something changed. */
export function runTimeRules() {
  const next = applyTimeRules(state, now());
  if (next !== state) update(() => next);
}

/** True once saved data has been loaded (use it to avoid redirecting too early). */
export const useHydrated = () => useSyncExternalStore(subscribe, () => hydrated, () => false);

/**
 * Changes when saved data loads, the user switches, or sample data is reset.
 * The root uses it to re-run route loaders and remount screens that still read the store directly.
 */
export const useSessionKey = () =>
  useSyncExternalStore(
    subscribe,
    () => `${hydrated ? 1 : 0}|${state.currentUserId ?? ""}|${state.seededAt}`,
    () => "server",
  );

// ---------- Clock ----------

/** The app's own clock in ms. All time rules must use this, never Date.now() directly. */
export const now = () => Date.now() + state.clockOffsetMs;
export const nowIso = () => new Date(now()).toISOString();

// ---------- Ids ----------

/** Short unique id with a readable prefix, e.g. "l-k3j9x2". */
export const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;

// ---------- Session actions ----------

export const currentUserId = () => state.currentUserId;
export const currentUser = () => state.users.find((u) => u.id === state.currentUserId) ?? null;

export function signInAs(userId: string) {
  update((s) => ({ ...s, currentUserId: userId }));
}

export function signOut() {
  update((s) => ({ ...s, currentUserId: null }));
}

/** Signs in with a (validated) email. Creates a new user without a nickname if the email is new. */
export function signInWithEmail(email: string): StoreUser {
  const existing = state.users.find((u) => u.email === email);
  if (existing) {
    signInAs(existing.id);
    return existing;
  }
  const user: StoreUser = { id: newId("u"), nickname: "", email };
  update((s) => ({ ...s, users: [...s.users, user], currentUserId: user.id }));
  return user;
}

export function setNickname(userId: string, nickname: string) {
  update((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, nickname } : u)) }));
}

/**
 * Demo "fast-forward": moves the app's own clock (used by every rule) and applies the time rules
 * at once, so expiries, reminders and handover questions appear immediately.
 */
export function advanceClock(ms: number) {
  update((s) => {
    const moved = { ...s, clockOffsetMs: s.clockOffsetMs + ms };
    return applyTimeRules(moved, Date.now() + moved.clockOffsetMs);
  });
}

/** Replaces everything with fresh sample data. Keeps the signed-in user if they still exist. */
export function resetSampleData() {
  const keep = state.currentUserId;
  const fresh = seedState();
  update(() => ({ ...fresh, currentUserId: fresh.users.some((u) => u.id === keep) ? keep : null }));
}
