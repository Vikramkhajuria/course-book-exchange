import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageSquare } from "lucide-react";
import { Page } from "@/components/app/AppShell";
import { pageHead } from "@/components/app/head";
import type { Booking } from "@/data/sample";
import { formatDateTime, formatPrice } from "@/lib/format";
import { getBook, getListing, getUser, myBookingsAsBuyer, myBookingsAsSeller } from "@/lib/sample-queries";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/bookings")({
  head: () => pageHead("My bookings", "Your meetings as a buyer and as a seller."),
  component: Bookings,
});

const statusLabel = { confirmed: "Confirmed", pending: "Waiting for seller", cancelled: "Cancelled" } as const;

function BookingRow({ b, role }: { b: Booking; role: "buyer" | "seller" }) {
  const l = getListing(b.listingId);
  const slot = l?.slots.find((s) => s.id === b.slotId);
  const other = role === "buyer" ? getUser(l?.sellerId ?? "") : getUser(b.buyerId);
  return (
    <li className="rounded-md border bg-card p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold">{getBook(l?.bookId ?? "")?.title}</p>
        <span className={`shrink-0 rounded-sm border-l-4 bg-muted px-2 py-0.5 text-xs font-semibold ${b.status === "confirmed" ? "border-success" : "border-warning"}`}>{statusLabel[b.status]}</span>
      </div>
      <p className="mt-1 text-sm">{slot && formatDateTime(slot.startsAt)} · {slot?.place}</p>
      <p className="text-sm text-muted-foreground">{role === "buyer" ? "Seller" : "Buyer"}: {other?.nickname} · {formatPrice(l?.priceSek ?? null)}</p>
      <Link to="/bookings/$bookingId" params={{ bookingId: b.id }} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link">
        <MessageSquare className="h-4 w-4" aria-hidden /> Messages ({b.messages.length})
      </Link>
    </li>
  );
}

function Bookings() {
  useAppState(); // re-render on store changes
  return (
    <Page title="My bookings">
      <section>
        <h2 className="mb-3 text-xl">As buyer</h2>
        <ul className="grid gap-3 sm:grid-cols-2">{myBookingsAsBuyer().map((b) => <BookingRow key={b.id} b={b} role="buyer" />)}</ul>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-xl">As seller</h2>
        <ul className="grid gap-3 sm:grid-cols-2">{myBookingsAsSeller().map((b) => <BookingRow key={b.id} b={b} role="seller" />)}</ul>
      </section>
    </Page>
  );
}
