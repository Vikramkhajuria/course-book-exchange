// Report, block and the notification inbox (Part D). Saved only in this browser's store.
import { bookingParts, cancelInState } from "@/lib/bookings";
import { isOpenBooking } from "@/lib/listings";
import { getState, newId, nowIso, update } from "@/lib/store";

export const REPORT_REASONS = ["Spam or scam", "Wrong or misleading information", "Offensive content", "Harassment", "Other"] as const;
export const REPORT_DETAILS_MAX = 1000;

export function reportTarget(reporterId: string, targetType: "listing" | "profile", targetId: string, reason: string, details: string): string | null {
  const s = getState();
  const exists = targetType === "listing" ? s.listings.some((l) => l.id === targetId) : s.users.some((u) => u.id === targetId);
  if (!exists) return "This no longer exists.";
  if (!(REPORT_REASONS as readonly string[]).includes(reason)) return "Choose a reason.";
  if (details.length > REPORT_DETAILS_MAX) return `Details can be at most ${REPORT_DETAILS_MAX} characters.`;
  update((st) => ({
    ...st,
    reports: [...st.reports, { id: newId("r"), reporterId, targetType, targetId, reason, details: details.trim(), createdAt: nowIso() }],
  }));
  return null;
}

export const hasBlocked = (blockerId: string, blockedId: string) =>
  getState().blocks.some((b) => b.blockerId === blockerId && b.blockedId === blockedId);

/**
 * Blocks a user. Listings are then hidden both ways (see sample-queries) and every open
 * booking between the two is cancelled right away (no 2-hour limit: this is a safety action).
 */
export function blockUser(blockerId: string, blockedId: string): string | null {
  if (blockerId === blockedId) return "You can't block yourself.";
  if (hasBlocked(blockerId, blockedId)) return "You have already blocked this user.";
  const at = nowIso();
  const between = (a: string, b: string, x: string, y: string) => (a === x && b === y) || (a === y && b === x);
  update((s) => {
    let next = { ...s, blocks: [...s.blocks, { blockerId, blockedId, createdAt: at }] };
    for (const b of s.bookings) {
      if (isOpenBooking(b.status) && between(b.buyerId, bookingParts(b, s).sellerId, blockerId, blockedId)) {
        next = cancelInState(next, b, blockerId, at);
      }
    }
    return next;
  });
  return null;
}

export function unblockUser(blockerId: string, blockedId: string) {
  update((s) => ({ ...s, blocks: s.blocks.filter((b) => !(b.blockerId === blockerId && b.blockedId === blockedId)) }));
}

// ---------- Inbox ----------

/** The user's notifications, newest first. */
export const notificationsFor = (userId: string) =>
  getState()
    .notifications.filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export function markRead(userId: string, id?: string) {
  update((s) => ({
    ...s,
    notifications: s.notifications.map((n) => (n.userId === userId && (id == null || n.id === id) ? { ...n, read: true } : n)),
  }));
}
