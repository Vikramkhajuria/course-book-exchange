import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Page } from "@/components/app/AppShell";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CURRENT_USER_ID, type Message } from "@/data/sample";
import { formatDateTime } from "@/lib/format";
import { getBook, getBooking, getListing, getUser } from "@/lib/sample-queries";

export const Route = createFileRoute("/bookings_/$bookingId")({
  loader: ({ params }) => {
    const booking = getBooking(params.bookingId);
    if (!booking) throw notFound();
    return { booking };
  },
  head: () => pageHead("Messages", "Messages for one booking."),
  component: Messages,
});

/** Message thread for one booking. Messages are plain text. Local-only in step 1. */
function Messages() {
  const { booking } = Route.useLoaderData();
  const l = getListing(booking.listingId);
  const [msgs, setMsgs] = useState<Message[]>(booking.messages);
  const [text, setText] = useState("");
  return (
    <Page title="Messages" back={<Link to="/bookings" className="mb-2 inline-block text-sm text-link">← My bookings</Link>}>
      <p className="-mt-4 mb-4 text-muted-foreground">{getBook(l?.bookId ?? "")?.title}</p>
      <ul className="space-y-3">
        {msgs.length === 0 && <li className="text-muted-foreground">No messages yet.</li>}
        {msgs.map((m) => {
          const mine = m.fromId === CURRENT_USER_ID;
          return (
            <li key={m.id} className={`max-w-[85%] rounded-md border p-3 shadow-card ${mine ? "ml-auto bg-muted" : "bg-card"}`}>
              <p className="text-xs text-muted-foreground">{mine ? "You" : getUser(m.fromId)?.nickname} · {formatDateTime(m.sentAt)}</p>
              <p className="mt-1 whitespace-pre-line break-words">{m.body}</p>
            </li>
          );
        })}
      </ul>
      <form className="mt-6 space-y-2" onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setMsgs([...msgs, { id: crypto.randomUUID(), fromId: CURRENT_USER_ID, body: text.trim(), sentAt: new Date().toISOString() }]);
        setText("");
      }}>
        <label htmlFor="msg" className="sr-only">Message</label>
        <Textarea id="msg" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message" />
        <Button type="submit" disabled={!text.trim()}>Send</Button>
      </form>
    </Page>
  );
}
