import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarPlus, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Page } from "@/components/app/AppShell";
import { BookingStatusBadge } from "@/components/app/BookingStatusBadge";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  acceptBooking, answerHandover, bookingParts, buildIcs, canCancel, canMessage, cancelBooking, checkMessage,
  declineBooking, decisionDeadline, HANDOVER_LABEL, handoverOpen, MESSAGE_MAX, sendMessage,
} from "@/lib/bookings";
import { formatDateTime, formatPrice, formatTimeRange } from "@/lib/format";
import { CANCEL_CUTOFF_MS } from "@/lib/rules";
import { getBook, getBooking, getUser, me, messagesFor } from "@/lib/sample-queries";
import { useAppState, useHydrated, type HandoverAnswer } from "@/lib/store";

export const Route = createFileRoute("/bookings_/$bookingId")({
  // Bookings made in this browser exist only in localStorage, so there is no server-side notFound().
  head: () => pageHead("Booking", "One booking: time, place, status and messages."),
  component: BookingPage,
});

const SAFETY_TIPS = [
  "Meet in a public place on campus, in daytime if you can.",
  "Look through the book before you pay.",
  "Pay in person with Swish or cash. Never pay in advance.",
  "Never share bank details, passwords or login codes.",
  "Bring a friend if that makes you feel safer.",
  "If something feels wrong, leave and report the user.",
];

/** Toast the error, or the success text. */
const done = (err: string | null, ok: string) => (err ? toast.error(err) : toast(ok));
const iso = (ms: number) => new Date(ms).toISOString();

/** Downloads text as a file without touching innerHTML (Blob + temporary link). */
function downloadFile(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function BookingPage() {
  useAppState(); // re-render on store changes
  const hydrated = useHydrated();
  const { bookingId } = Route.useParams();
  const [text, setText] = useState("");
  const [msgError, setMsgError] = useState<string | null>(null);

  const b = getBooking(bookingId);
  const { slot, listing, sellerId } = b ? bookingParts(b) : { slot: undefined, listing: undefined, sellerId: "" };
  const role = b && b.buyerId === me() ? "buyer" : sellerId === me() ? "seller" : null;

  if (!b || !role) {
    return (
      <Page title="Booking">
        <p className="text-muted-foreground">{hydrated ? "This booking doesn't exist or isn't yours." : "Loading…"}</p>
      </Page>
    );
  }

  const book = listing && getBook(listing.bookId);
  const otherId = role === "buyer" ? sellerId : b.buyerId;
  const other = getUser(otherId);
  const msgs = messagesFor(b.id);
  const start = slot ? Date.parse(slot.startsAt) : 0;
  const end = start + (slot?.durationMin ?? 0) * 60_000;
  const myAnswer = b.handover[me()];
  const theirAnswer = b.handover[otherId];
  const mayCancel = canCancel(b) && !(b.status === "requested" && role === "seller");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const err = sendMessage(me(), b.id, text);
    setMsgError(err);
    if (!err) setText("");
  };

  const addToCalendar = () => {
    if (!slot) return;
    const ics = buildIcs({
      uid: b.id,
      startMs: start,
      endMs: end,
      title: `Book handover: ${book?.title ?? "course book"}`,
      place: slot.place,
      description: `Meet ${other?.nickname ?? "the other student"} (Course Book Swap). Price: ${formatPrice(listing?.priceSek ?? null)}, paid in person.`,
    });
    downloadFile("book-handover.ics", ics, "text/calendar;charset=utf-8");
  };

  return (
    <Page title="Booking" back={<Link to="/bookings" className="mb-2 inline-block text-sm text-link">← My bookings</Link>}>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* Summary */}
          <section className="rounded-md border bg-card p-5 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg">
                {listing ? <Link to="/listings/$listingId" params={{ listingId: listing.id }} className="text-link">{book?.title}</Link> : "Deleted listing"}
              </h2>
              <BookingStatusBadge status={b.status} role={role} />
            </div>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="font-semibold">When</dt><dd>{slot ? `${formatDateTime(slot.startsAt)} (${formatTimeRange(slot.startsAt, slot.durationMin)})` : "Unknown"}</dd>
              <dt className="font-semibold">Where</dt><dd>{slot?.place ?? "Unknown"}</dd>
              <dt className="font-semibold">{role === "buyer" ? "Seller" : "Buyer"}</dt>
              <dd><Link to="/users/$userId" params={{ userId: otherId }} className="text-link">{other?.nickname}</Link></dd>
              <dt className="font-semibold">Price</dt><dd>{formatPrice(listing?.priceSek ?? null)}{listing?.negotiable ? " (negotiable)" : ""}, paid in person</dd>
            </dl>

            <StatusText status={b.status} role={role} other={other?.nickname ?? "the other person"} deadline={iso(decisionDeadline(b))} cancelledByMe={b.cancelledBy === me()} />

            <div className="mt-4 flex flex-wrap gap-2">
              {b.status === "requested" && role === "seller" && (
                <>
                  <Button onClick={() => done(acceptBooking(me(), b.id), "Booking accepted. The listing is now Reserved.")}>Accept</Button>
                  <Button variant="outline" onClick={() => done(declineBooking(me(), b.id), "Request declined")}>Decline</Button>
                </>
              )}
              {b.status === "accepted" && slot && (
                <Button variant="outline" onClick={addToCalendar}><CalendarPlus aria-hidden /> Add to calendar</Button>
              )}
              {mayCancel && (
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button variant="ghost" className="text-error-text">Cancel booking</Button></AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                      <AlertDialogDescription>{other?.nickname} will see that you cancelled. This can't be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep booking</AlertDialogCancel>
                      <AlertDialogAction onClick={() => done(cancelBooking(me(), b.id), "Booking cancelled")}>Cancel booking</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
            {/* Cancel cutoff: 2 hours before the meeting */}
            {slot && b.status === "accepted" && !handoverOpen(b) && (
              <p className="mt-2 text-sm text-muted-foreground">
                {mayCancel ? "You can cancel until" : "It's too late to cancel. The cutoff was"} {formatDateTime(iso(start - CANCEL_CUTOFF_MS))}.
              </p>
            )}
          </section>

          {/* After the meeting */}
          {(handoverOpen(b) || Object.keys(b.handover).length > 0) && (
            <section className="rounded-md border bg-card p-5 shadow-card">
              <h2 className="text-lg">How did the meeting go?</h2>
              {myAnswer ? (
                <p className="mt-2">You answered: <span className="font-semibold">{HANDOVER_LABEL[myAnswer]}</span></p>
              ) : handoverOpen(b) ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {(Object.keys(HANDOVER_LABEL) as HandoverAnswer[]).map((a) => (
                    <Button key={a} variant={a === "done" ? "default" : "outline"} className="h-auto min-h-11 whitespace-normal" onClick={() => done(answerHandover(me(), b.id, a), "Thanks for answering")}>
                      {HANDOVER_LABEL[a]}
                    </Button>
                  ))}
                </div>
              ) : null}
              <p className="mt-2 text-sm text-muted-foreground">
                {theirAnswer ? `${other?.nickname} has answered.` : `Waiting for ${other?.nickname} to answer.`}
              </p>
            </section>
          )}

          {/* Messages: text only, rendered as plain text */}
          <section className="rounded-md border bg-card p-5 shadow-card">
            <h2 className="text-lg">Messages</h2>
            <ul className="mt-3 space-y-3">
              {msgs.length === 0 && (
                <li className="text-muted-foreground">
                  {b.status === "requested" ? "Messages open when the seller accepts the booking." : "No messages."}
                </li>
              )}
              {msgs.map((m) => {
                const mine = m.fromId === me();
                return (
                  <li key={m.id} className={`max-w-[85%] rounded-md border p-3 shadow-card ${mine ? "ml-auto bg-muted" : "bg-card"}`}>
                    <p className="text-xs text-muted-foreground">{mine ? "You" : getUser(m.fromId)?.nickname} · {formatDateTime(m.sentAt)}</p>
                    <p className="mt-1 whitespace-pre-line break-words">{m.body}</p>
                  </li>
                );
              })}
            </ul>
            {canMessage(b) ? (
              <form className="mt-4 space-y-2" onSubmit={send}>
                <label htmlFor="msg" className="sr-only">Message</label>
                <Textarea
                  id="msg"
                  maxLength={MESSAGE_MAX}
                  value={text}
                  onChange={(e) => { setText(e.target.value); setMsgError(null); }}
                  placeholder="Write a message"
                  aria-describedby="msg-help"
                  aria-invalid={msgError != null}
                />
                <p id="msg-help" className="text-sm text-muted-foreground">{text.length}/{MESSAGE_MAX}. No emails, phone numbers or links.</p>
                {msgError && <p role="alert" className="text-sm font-semibold text-error-text">{msgError}</p>}
                <Button type="submit" disabled={checkMessage(text) === "Write a message first."}>Send</Button>
              </form>
            ) : (
              b.status !== "requested" && <p className="mt-3 text-sm text-muted-foreground">This conversation is closed.</p>
            )}
          </section>
        </div>

        {/* Safety tips */}
        <aside className="h-fit rounded-md border-l-4 border-info bg-card p-5 shadow-card">
          <h2 className="flex items-center gap-2 text-lg"><ShieldCheck className="h-5 w-5 text-info" aria-hidden /> Safety tips</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{SAFETY_TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
        </aside>
      </div>
    </Page>
  );
}

/** One sentence explaining the current status to this person. */
function StatusText({ status, role, other, deadline, cancelledByMe }: {
  status: string; role: "buyer" | "seller"; other: string; deadline: string; cancelledByMe: boolean;
}) {
  const by = formatDateTime(deadline);
  const text: Record<string, string> = {
    requested: role === "seller"
      ? `${other} wants to meet. Accept or decline by ${by}, otherwise the request expires.`
      : `Waiting for ${other} to answer. If there is no answer by ${by}, the request expires.`,
    accepted: "The meeting is booked. Messages are open below.",
    declined: role === "seller" ? "You declined this request." : `${other} declined this request. You can book another time.`,
    expired: "The seller did not answer in time, so the request expired.",
    cancelled: cancelledByMe ? "You cancelled this booking." : `${other} cancelled this booking.`,
    completed: "Both of you confirmed the handover. The listing is marked as sold.",
    missed: "Neither of you could come. The listing is available again.",
    review: "Sent for review. In the real service a moderator would look at this; in this prototype nothing more happens.",
  };
  return <p className="mt-4 text-sm">{text[status]}</p>;
}
