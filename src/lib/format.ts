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

/** Price label. No payments in the app: money is handled in person. */
export const formatPrice = (sek: number | null) => (sek == null ? "Free" : `${sek} kr`);
