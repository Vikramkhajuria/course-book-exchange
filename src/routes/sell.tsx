import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Page } from "@/components/app/AppShell";
import { StatusBadge } from "@/components/app/ListingActions";
import { ListingDetailsForm, SlotEditor, type EditorSlot } from "@/components/app/ListingForm";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addSlot, checkDraft, checkSlot, createListing, draftFromListing, emptyDraft, MAX_OPEN_LISTINGS, openListingCount,
  removeSlot, updateListing, type DraftErrors, type ListingDraft,
} from "@/lib/listings";
import { bookMeta } from "@/lib/format";
import { activeCourses, booksForCourse, getBook, getCourse, getListing, me } from "@/lib/sample-queries";
import { newId, useAppState, useHydrated } from "@/lib/store";

type Search = { edit?: string };

export const Route = createFileRoute("/sell")({
  validateSearch: (s: Record<string, unknown>): Search => (typeof s["edit"] === "string" ? { edit: s["edit"] } : {}),
  head: () => pageHead("New listing", "List a used course book in four guided steps."),
  component: SellPage,
});

function SellPage() {
  useAppState(); // re-render on store changes
  const { edit } = Route.useSearch();
  return edit ? <EditListing id={edit} /> : <NewListing />;
}

const STEPS = ["Course", "Book", "Details", "Time slots"] as const;

/** Guided flow: course -> book -> details -> slots. Publishing saves a real listing in the store. */
function NewListing() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [courseCode, setCourseCode] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [bookId, setBookId] = useState("");
  const [draft, setDraft] = useState<ListingDraft>(emptyDraft());
  const [errors, setErrors] = useState<DraftErrors>({});
  const [slots, setSlots] = useState<EditorSlot[]>([]); // not saved until "Publish"

  const book = getBook(bookId);
  // Ended courses are not offered for new listings.
  const filtered = activeCourses().filter((c) => `${c.code} ${c.name}`.toLowerCase().includes(courseFilter.toLowerCase()));

  if (openListingCount(me()) >= MAX_OPEN_LISTINGS) {
    return (
      <Page title="New listing">
        <div className="rounded-md border-l-4 border-warning bg-card p-5 shadow-card">
          <p className="font-semibold">You already have {MAX_OPEN_LISTINGS} active listings.</p>
          <p className="mt-1 text-muted-foreground">Mark one as sold or delete one before adding a new listing.</p>
          <Button asChild variant="outline" className="mt-4"><Link to="/my-listings">Go to My listings</Link></Button>
        </div>
      </Page>
    );
  }

  const next = () => {
    if (step === 2) {
      const e = checkDraft(draft);
      setErrors(e);
      if (Object.keys(e).length > 0) return;
    }
    setStep(step + 1);
  };

  const publish = () => {
    const res = createListing(me(), courseCode, bookId, draft, slots.map(({ startsAt, durationMin, place }) => ({ startsAt, durationMin: durationMin === 15 ? 15 : 30, place })));
    if (!res.ok) return void toast.error(res.error);
    toast("Listing published");
    navigate({ to: "/listings/$listingId", params: { listingId: res.id } });
  };

  return (
    <Page title="New listing">
      <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={`rounded-md px-2 py-2 text-center text-xs font-semibold sm:text-sm ${i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      <div className="rounded-md border bg-card p-5 shadow-card">
        {step === 0 && (
          <div className="space-y-3">
            <Label htmlFor="cf">Which course is the book for?</Label>
            <Input id="cf" placeholder="Filter by code or name" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} />
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {filtered.map((c) => (
                <li key={c.code}>
                  <button type="button" aria-pressed={courseCode === c.code} onClick={() => { setCourseCode(c.code); setBookId(""); }} className={`w-full min-h-11 rounded-md border p-3 text-left ${courseCode === c.code ? "border-primary-hover bg-muted" : ""}`}>
                    <span className="font-bold">{c.code}</span> · {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-2">
            <p className="font-semibold">Which book? ({courseCode} {getCourse(courseCode)?.name})</p>
            {booksForCourse(courseCode).map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={bookId === b.id}
                onClick={() => { setBookId(b.id); setDraft({ ...draft, editionOwned: b.edition }); }}
                className={`block w-full min-h-11 rounded-md border p-3 text-left ${bookId === b.id ? "border-primary-hover bg-muted" : ""}`}
              >
                <span className="block font-semibold">{b.title}</span><span className="text-sm text-muted-foreground">{bookMeta(b.authors, b.edition)}</span>
              </button>
            ))}
          </div>
        )}
        {step === 2 && book && (
          <div className="space-y-4">
            <p className="font-semibold">{book.title}</p>
            <ListingDetailsForm book={book} draft={draft} setDraft={(d) => { setDraft(d); setErrors({}); }} errors={errors} />
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <p className="font-semibold">When and where can buyers meet you?</p>
            <SlotEditor
              slots={slots}
              onAdd={(d) => {
                const res = checkSlot(d, slots);
                if (!res.ok) return res.error;
                setSlots([...slots, { id: newId("draft"), ...res.slot }]);
                return null;
              }}
              onRemove={(id) => { setSlots(slots.filter((s) => s.id !== id)); return null; }}
            />
          </div>
        )}

        <div className="mt-6 flex justify-between gap-3">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
          {step < 3 ? (
            <Button disabled={(step === 0 && !courseCode) || (step === 1 && !bookId)} onClick={next}>Next</Button>
          ) : (
            <Button disabled={slots.length === 0} onClick={publish}>Publish listing</Button>
          )}
        </div>
      </div>
    </Page>
  );
}

/** Edit details of an Active listing (Save) and manage its time slots (saved immediately). */
function EditListing({ id }: { id: string }) {
  const navigate = useNavigate();
  const hydrated = useHydrated();
  const listing = getListing(id);
  const [draft, setDraft] = useState<ListingDraft | null>(listing ? draftFromListing(listing) : null);
  const [errors, setErrors] = useState<DraftErrors>({});
  const book = listing && getBook(listing.bookId);

  // Saved data may load after the first render; fill the form once it does.
  if (listing && draft == null) setDraft(draftFromListing(listing));

  if (!listing || !book || listing.sellerId !== me() || !draft) {
    return <Page title="Edit listing"><p className="text-muted-foreground">{hydrated ? "This listing doesn't exist or isn't yours." : "Loading…"}</p></Page>;
  }

  const save = () => {
    const e = checkDraft(draft);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    const err = updateListing(id, me(), draft);
    if (err) return void toast.error(err);
    toast("Changes saved");
    navigate({ to: "/listings/$listingId", params: { listingId: id } });
  };

  return (
    <Page title="Edit listing" back={<Link to="/listings/$listingId" params={{ listingId: id }} className="mb-2 inline-block text-sm text-link">← Back to listing</Link>}>
      <p className="-mt-4 mb-6 flex items-center gap-3 text-muted-foreground">{book.title} · {listing.courseCode} <StatusBadge status={listing.status} /></p>
      {listing.status !== "active" ? (
        <p className="rounded-md border bg-card p-5 shadow-card">Only active listings can be edited.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-md border bg-card p-5 shadow-card">
            <h2 className="mb-4 text-lg">Details</h2>
            <ListingDetailsForm book={book} draft={draft} setDraft={(d) => { setDraft(d); setErrors({}); }} errors={errors} excludeListingId={id} />
            <Button className="mt-6" onClick={save}>Save changes</Button>
          </section>
          <section className="rounded-md border bg-card p-5 shadow-card">
            <h2 className="mb-1 text-lg">Time slots</h2>
            <p className="mb-4 text-sm text-muted-foreground">Changes to slots are saved right away.</p>
            <SlotEditor slots={listing.slots} onAdd={(d) => addSlot(id, d)} onRemove={(sid) => removeSlot(sid)} />
          </section>
        </div>
      )}
    </Page>
  );
}
