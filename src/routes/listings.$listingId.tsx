import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Page } from "@/components/app/AppShell";
import { ReportLink } from "@/components/app/ReportLink";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";
import { getBook, getCourse, getListing, getUser } from "@/lib/sample-queries";

export const Route = createFileRoute("/listings/$listingId")({
  loader: ({ params }) => {
    const listing = getListing(params.listingId);
    if (!listing) throw notFound();
    return { listing };
  },
  head: ({ loaderData }) => pageHead(loaderData ? getBook(loaderData.listing.bookId)?.title ?? "Listing" : "Listing", "Listing details and free time slots to meet the seller."),
  component: ListingPage,
});

function ListingPage() {
  const { listing } = Route.useLoaderData();
  const book = getBook(listing.bookId);
  const seller = getUser(listing.sellerId);
  const course = getCourse(listing.courseCode);
  const free = listing.slots.filter((s) => !s.booked);
  const [slot, setSlot] = useState<string | null>(null);

  return (
    <Page title={book?.title ?? "Listing"}>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <section className="rounded-md border bg-card p-5 shadow-card">
          <p className="text-3xl font-bold font-heading">{formatPrice(listing.priceSek)}</p>
          <p className="text-sm text-muted-foreground">Pay in person when you meet. No payments in the app.</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="font-semibold">Book</dt><dd><Link to="/books/$bookId" params={{ bookId: listing.bookId }} className="text-link">{book?.title}</Link>, {book?.edition} ed.</dd>
            <dt className="font-semibold">Authors</dt><dd>{book?.authors}</dd>
            <dt className="font-semibold">Course</dt><dd><Link to="/courses/$code" params={{ code: listing.courseCode }} className="text-link">{listing.courseCode} {course?.name}</Link></dd>
            <dt className="font-semibold">Condition</dt><dd>{listing.condition}</dd>
            <dt className="font-semibold">Listed</dt><dd>{formatDate(listing.createdAt)}</dd>
            <dt className="font-semibold">Seller</dt><dd><Link to="/users/$userId" params={{ userId: listing.sellerId }} className="text-link">{seller?.nickname}</Link></dd>
          </dl>
          <p className="mt-4 whitespace-pre-line">{listing.description}</p>
          <div className="mt-4"><ReportLink type="listing" id={listing.id} /></div>
        </section>

        <section className="rounded-md border bg-card p-5 shadow-card">
          <h2 className="text-lg">Free time slots</h2>
          {free.length === 0 ? <p className="mt-2 text-muted-foreground">No free slots right now.</p> : (
            <fieldset className="mt-3 space-y-2">
              <legend className="sr-only">Choose a time slot</legend>
              {free.map((s) => (
                <label key={s.id} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-md border p-3 ${slot === s.id ? "border-primary-hover bg-muted" : ""}`}>
                  <input type="radio" name="slot" value={s.id} checked={slot === s.id} onChange={() => setSlot(s.id)} className="mt-1 h-4 w-4 accent-[var(--link)]" />
                  <span><span className="block font-semibold">{formatDateTime(s.startsAt)}</span><span className="text-sm text-muted-foreground">{s.place}</span></span>
                </label>
              ))}
            </fieldset>
          )}
          <Button size="lg" className="mt-4 w-full" disabled={!slot} onClick={() => toast("Booking comes in a later step. This is sample data.")}>
            Book this time
          </Button>
        </section>
      </div>
    </Page>
  );
}
