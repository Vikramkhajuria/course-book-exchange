import { bookingStatusLabel } from "@/lib/bookings";
import type { BookingStatus } from "@/lib/store";

/** Left border colour per status (same badge style as listing statuses). */
const BORDER: Record<BookingStatus, string> = {
  requested: "border-warning",
  accepted: "border-success",
  completed: "border-info",
  review: "border-destructive",
  declined: "border-muted-foreground",
  expired: "border-muted-foreground",
  cancelled: "border-muted-foreground",
  missed: "border-muted-foreground",
};

export function BookingStatusBadge({ status, role }: { status: BookingStatus; role: "buyer" | "seller" }) {
  return (
    <span className={`inline-block shrink-0 rounded-sm border-l-4 bg-muted px-2 py-0.5 text-xs font-semibold ${BORDER[status]}`}>
      {bookingStatusLabel(status, role)}
    </span>
  );
}
