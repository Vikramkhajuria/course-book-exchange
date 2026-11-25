import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageSquare } from "lucide-react";
import { Page } from "@/components/app/AppShell";
import { BookingStatusBadge } from "@/components/app/BookingStatusBadge";
import { pageHead } from "@/components/app/head";
import { bookingParts, decisionDeadline } from "@/lib/bookings";
import { formatDateTime, formatPrice, formatTimeRange } from "@/lib/format";
import { getBook, getUser, messagesFor, myBookingsAsBuyer, myBookingsAsSeller } from "@/lib/sample-queries";
import { useAppState, type StoreBooking } from "@/lib/store";

export const Route = createFileRoute("/bookings")({
  head: () => pageHead("My bookings", "Your meetings as a buyer and as a seller."),
  component: Bookings,
});

function BookingRow({ b, role }: { b: StoreBooking; role: "buyer" | "seller" }) {
  const { slot, listing, sellerId } = bookingParts(b);
  const other = getUser(role === "buyer" ? sellerId : b.buyerId);
  const count = messagesFor(b.id).length;
  return (
    <li className="rounded-md border bg-card p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold">{listing ? getBook(listing.bookId)?.title : "Deleted listing"}</p>
        <BookingStatusBadge status={b.status} role={role} />
      </div>
      {slot && <p className="mt-1 text-sm">{formatDateTime(slot.startsAt)} ({formatTimeRange(slot.startsAt, slot.durationMin)}) · {slot.place}</p>}
      <p className="text-sm text-muted-foreground">
        {role === "buyer" ? "Seller" : "Buyer"}: {other?.nickname} · {formatPrice(listing?.priceSek ?? null)}
      </p>
      {b.status === "requested" && (
        <p className="mt-1 text-sm text-muted-foreground">Seller answers by {formatDateTime(new Date(decisionDeadline(b)).toISOString())}</p>
      )}
      <Link to="/bookings/$bookingId" params={{ bookingId: b.id }} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link">
        <MessageSquare className="h-4 w-4" aria-hidden /> Open booking{count > 0 && ` · ${count} message${count === 1 ? "" : "s"}`}
      </Link>
    </li>
  );
}

function Bookings() {
  useAppState(); // re-render on store changes
  const asBuyer = myBookingsAsBuyer();
  const asSeller = myBookingsAsSeller();
  return (
    <Page title="My bookings">
      <section>
        <h2 className="mb-3 text-xl">As buyer</h2>
        {asBuyer.length === 0 && <p className="text-muted-foreground">You haven't booked anything yet.</p>}
        <ul className="grid gap-3 sm:grid-cols-2">{asBuyer.map((b) => <BookingRow key={b.id} b={b} role="buyer" />)}</ul>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-xl">As seller</h2>
        {asSeller.length === 0 && <p className="text-muted-foreground">No one has booked your listings yet.</p>}
        <ul className="grid gap-3 sm:grid-cols-2">{asSeller.map((b) => <BookingRow key={b.id} b={b} role="seller" />)}</ul>
      </section>
    </Page>
  );
}
