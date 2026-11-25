import { Link } from "@tanstack/react-router";
import type { Listing } from "@/data/sample";
import { getBook, getUser } from "@/lib/sample-queries";
import { formatPrice } from "@/lib/format";

/** White card summarising one listing. All text rendered as plain text. */
export function ListingCard({ listing }: { listing: Listing }) {
  const book = getBook(listing.bookId);
  const seller = getUser(listing.sellerId);
  const freeSlots = listing.slots.filter((s) => !s.booked).length;
  return (
    <Link
      to="/listings/$listingId"
      params={{ listingId: listing.id }}
      className="block rounded-md border bg-card p-4 shadow-card transition-colors hover:border-primary-hover"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base leading-snug">{book?.title}</h3>
        <span className={`shrink-0 rounded-sm px-2 py-0.5 text-sm font-bold ${listing.priceSek == null ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
          {formatPrice(listing.priceSek)}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{book?.authors} · {book?.edition} ed.</p>
      <p className="mt-2 text-sm">
        {listing.courseCode} · {listing.condition} · {seller?.nickname}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{freeSlots} free time slot{freeSlots === 1 ? "" : "s"}</p>
    </Link>
  );
}
