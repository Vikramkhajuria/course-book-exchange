import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Page } from "@/components/app/AppShell";
import { ListingActions, StatusBadge } from "@/components/app/ListingActions";
import { ReportLink } from "@/components/app/ReportLink";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { formatDate, formatDateTime, formatPrice, formatTimeRange } from "@/lib/format";
import { requestBooking, whyCantBook } from "@/lib/bookings";
import { isDifferentEdition } from "@/lib/listings";
import { BOOK_MIN_LEAD_MS } from "@/lib/rules";
import { blockedWithMe, freeFutureSlots, getBook, getCourse, getListing, getUser, me } from "@/lib/sample-queries";
import { BlockButton } from "@/components/app/BlockButton";
import { now, useAppState, useHydrated } from "@/lib/store";

/** Before a slot is chosen, only show reasons that apply to every slot (not "too soon" for one). */
const generalBlocker = (why: string | null) => (why && !why.startsWith("Choose a time") ? why : null);

export const Route = createFileRoute("/listings/$listingId")({
  // No notFound() here: listings created in this browser only exist in localStorage, which the
  // server can't see. The component handles a missing listing after saved data has loaded.
  loader: ({ params }) => ({ title: getBook(getListing(params.listingId)?.bookId ?? "")?.title ?? "Listing" }),
  head: ({ loaderData }) => pageHead(loaderData?.title ?? "Listing", "Listing details and free time slots to meet the seller."),
  component: ListingPage,
});

function ListingPage() {
  useAppState(); // re-render on store changes
  const hydrated = useHydrated();
  const { listingId } = Route.useParams();
  const listing = getListing(listingId);
  const navigate = useNavigate();
  const [slot, setSlot] = useState<string | null>(null);

  if (!listing) {
    return (
      <Page title="Listing">
        <p className="text-muted-foreground">{hydrated ? "This listing doesn't exist anymore." : "Loading…"}</p>
        {hydrated && <Link to="/" className="mt-4 inline-block text-link">Back to home</Link>}
      </Page>
    );
  }

  const book = getBook(listing.bookId);
  const seller = getUser(listing.sellerId);
  const course = getCourse(listing.courseCode);
  const mine = listing.sellerId === me();
  const blocked = !mine && blockedWithMe(listing.sellerId); // either direction
  const free = freeFutureSlots(listing);
  const otherEdition = book != null && isDifferentEdition(listing.editionOwned, book.edition);
  // Reason the current user can't request the chosen (or any free) slot, e.g. blocked or at the limit.
  const firstFree = free[0];
  const blocker = mine ? null : slot ? whyCantBook(me(), slot) : firstFree ? generalBlocker(whyCantBook(me(), firstFree.id)) : null;

  return (
    <Page title={book?.title ?? "Listing"}>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <section className="rounded-md border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-3xl font-bold font-heading">{formatPrice(listing.priceSek)}</p>
            {listing.negotiable && <span className="rounded-sm bg-muted px-2 py-0.5 text-sm font-semibold">Negotiable</span>}
            {listing.status !== "active" && <StatusBadge status={listing.status} />}
          </div>
          <p className="text-sm text-muted-foreground">Pay in person when you meet. No payments in the app.</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="font-semibold">Book</dt><dd><Link to="/books/$bookId" params={{ bookId: listing.bookId }} className="text-link">{book?.title}</Link>{book?.edition ? `, ${book.edition} ed.` : ""}</dd>
            <dt className="font-semibold">Authors</dt><dd>{book?.authors}</dd>
            <dt className="font-semibold">Edition owned</dt>
            <dd>
              {listing.editionOwned || "Not stated"}
              {otherEdition && (
                <span className="ml-2 inline-flex items-center gap-1 rounded-sm border-l-4 border-warning bg-muted px-1.5 text-xs font-semibold">
                  <AlertTriangle className="h-3 w-3 text-warning" aria-hidden /> Different edition
                </span>
              )}
            </dd>
            <dt className="font-semibold">Course</dt><dd><Link to="/courses/$code" params={{ code: listing.courseCode }} className="text-link">{listing.courseCode} {course?.name}</Link></dd>
            <dt className="font-semibold">Condition</dt><dd>{listing.condition}</dd>
            <dt className="font-semibold">Notes</dt><dd>{listing.description}</dd>
            <dt className="font-semibold">Listed</dt><dd>{formatDate(listing.createdAt)}</dd>
            <dt className="font-semibold">Seller</dt><dd><Link to="/users/$userId" params={{ userId: listing.sellerId }} className="text-link">{seller?.nickname}</Link></dd>
          </dl>
          {listing.note && <p className="mt-4 whitespace-pre-line break-words">{listing.note}</p>}
          {!mine && (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <ReportLink type="listing" id={listing.id} />
              <BlockButton userId={listing.sellerId} />
            </div>
          )}
        </section>

        {mine ? (
          <section className="rounded-md border bg-card p-5 shadow-card">
            <h2 className="text-lg">Your listing</h2>
            <p className="mt-1 flex items-center gap-2 text-sm">Status: <StatusBadge status={listing.status} /></p>
            {listing.status === "active" && <p className="mt-1 text-sm text-muted-foreground">Expires {formatDate(listing.expiresAt)} unless sold.</p>}
            <h3 className="mt-4 text-base">Time slots</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {listing.slots.length === 0 && <li className="text-muted-foreground">No time slots.</li>}
              {listing.slots.map((s) => (
                <li key={s.id}>{formatDateTime(s.startsAt)} ({formatTimeRange(s.startsAt, s.durationMin)}) · {s.place}{s.booked ? " · Booked" : ""}</li>
              ))}
            </ul>
            <div className="mt-4"><ListingActions listing={listing} /></div>
          </section>
        ) : listing.status !== "active" || blocked ? (
          <section className="rounded-md border bg-card p-5 shadow-card">
            <h2 className="text-lg">Not available</h2>
            <p className="mt-2 text-muted-foreground">
              {blocked
                ? "You can't book with this user."
                : listing.status === "reserved" ? "Another student has booked this book." : "This listing is no longer available."}
            </p>
          </section>
        ) : (
          <section className="rounded-md border bg-card p-5 shadow-card">
            <h2 className="text-lg">Free time slots</h2>
            {free.length === 0 ? <p className="mt-2 text-muted-foreground">No free slots right now.</p> : (
              <fieldset className="mt-3 space-y-2">
                <legend className="sr-only">Choose a time slot</legend>
                {free.map((s) => {
                  const tooSoon = Date.parse(s.startsAt) - now() < BOOK_MIN_LEAD_MS;
                  return (
                    <label key={s.id} className={`flex min-h-11 items-start gap-3 rounded-md border p-3 ${tooSoon ? "opacity-60" : "cursor-pointer"} ${slot === s.id ? "border-primary-hover bg-muted" : ""}`}>
                      <input type="radio" name="slot" value={s.id} checked={slot === s.id} disabled={tooSoon} onChange={() => setSlot(s.id)} className="mt-1 h-4 w-4 accent-[var(--link)]" />
                      <span>
                        <span className="block font-semibold">{formatDateTime(s.startsAt)}</span>
                        <span className="text-sm text-muted-foreground">{formatTimeRange(s.startsAt, s.durationMin)} · {s.place}{tooSoon && " · Too soon to book"}</span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            )}
            {/* Show why booking isn't possible (blocked, limit, too soon...), checked for the chosen slot. */}
            {blocker && <p role="alert" className="mt-3 text-sm font-semibold text-error-text">{blocker}</p>}
            <Button
              size="lg"
              className="mt-4 w-full"
              disabled={!slot || blocker != null}
              onClick={() => {
                if (!slot) return;
                const res = requestBooking(me(), slot);
                if (!res.ok) return void toast.error(res.error);
                toast("Request sent. The seller has up to 24 hours to answer.");
                navigate({ to: "/bookings/$bookingId", params: { bookingId: res.id } });
              }}
            >
              Request this time
            </Button>
            <p className="mt-2 text-sm text-muted-foreground">Times must be at least 3 hours from now. You pay in person when you meet.</p>
          </section>
        )}
      </div>
    </Page>
  );
}
