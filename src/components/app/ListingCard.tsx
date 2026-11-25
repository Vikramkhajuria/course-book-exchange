import { Link } from "@tanstack/react-router";
import { freeFutureSlots, getBook, getUser, type ListingView } from "@/lib/sample-queries";
import { bookMeta, formatPrice } from "@/lib/format";
import { isDifferentEdition } from "@/lib/listings";

/** White card summarising one listing. All text rendered as plain text. */
export function ListingCard({ listing }: { listing: ListingView }) {
  const book = getBook(listing.bookId);
  const seller = getUser(listing.sellerId);
  const freeSlots = freeFutureSlots(listing).length;
  const otherEdition = book != null && isDifferentEdition(listing.editionOwned, book.edition);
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
      <p className="mt-1 text-sm text-muted-foreground">
        {bookMeta(book?.authors, listing.editionOwned || book?.edition)}
        {otherEdition && <span className="ml-2 rounded-sm border-l-4 border-warning bg-muted px-1.5 text-xs font-semibold text-foreground">Different edition</span>}
      </p>
      <p className="mt-2 text-sm">
        {listing.courseCode} · {listing.condition} · {seller?.nickname}
        {listing.negotiable && " · Negotiable"}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{freeSlots} free time slot{freeSlots === 1 ? "" : "s"}</p>
    </Link>
  );
}
