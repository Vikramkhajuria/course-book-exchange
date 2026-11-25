// Form parts shared by "New listing" and "Edit listing": the details form and the slot editor.
// Validation rules come from src/lib/listings.ts; this file only displays them.
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Book } from "@/data/sample";
import { formatDateTime, formatTimeRange, stockholmDateInput } from "@/lib/format";
import {
  CONDITIONS, isDifferentEdition, MARKINGS, NOTE_MAX, PLACE_MAX, PLACES, PRICE_MAX, PRICE_MIN, priceHint,
  SLOT_MAX_DAYS_AHEAD, type DraftErrors, type ListingDraft, type SlotDraft,
} from "@/lib/listings";
import { now } from "@/lib/store";

const FieldError = ({ id, msg }: { id: string; msg: string | undefined }) =>
  msg ? <p id={id} role="alert" className="mt-1 text-sm font-semibold text-error-text">{msg}</p> : null;

const selectClass = "mt-1 h-11 w-full rounded-md border border-input bg-card px-3";

/** Price/free, condition, markings, edition and note. Controlled by the parent. */
export function ListingDetailsForm({
  book, draft, setDraft, errors, excludeListingId,
}: {
  book: Book;
  draft: ListingDraft;
  setDraft: (d: ListingDraft) => void;
  errors: DraftErrors;
  excludeListingId?: string;
}) {
  const set = <K extends keyof ListingDraft>(k: K, v: ListingDraft[K]) => setDraft({ ...draft, [k]: v });
  const hint = priceHint(book.id, excludeListingId);
  // Seeded listings may have free-text markings; keep that text selectable.
  const markingOptions: string[] = (MARKINGS as readonly string[]).includes(draft.markings) || !draft.markings ? [...MARKINGS] : [draft.markings, ...MARKINGS];

  return (
    <div className="space-y-5">
      <fieldset aria-describedby={errors.priceMode ? "err-mode" : undefined}>
        <legend className="text-sm font-semibold">Price</legend>
        <div className="mt-1 grid gap-2 sm:grid-cols-2">
          {([["price", "Sell for a price"], ["free", "Give it away for free"]] as const).map(([v, label]) => (
            <label key={v} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border p-3 ${draft.priceMode === v ? "border-primary-hover bg-muted" : ""}`}>
              <input type="radio" name="priceMode" value={v} checked={draft.priceMode === v} onChange={() => set("priceMode", v)} className="h-4 w-4 accent-[var(--link)]" />
              {label}
            </label>
          ))}
        </div>
        <FieldError id="err-mode" msg={errors.priceMode} />

        {draft.priceMode === "price" && (
          <div className="mt-3 space-y-2">
            <Label htmlFor="price">Price (kr, whole number {PRICE_MIN}–{PRICE_MAX})</Label>
            <Input
              id="price"
              inputMode="numeric"
              value={draft.price}
              onChange={(e) => set("price", e.target.value.replace(/[^\d]/g, "").slice(0, 4))}
              aria-invalid={errors.price != null}
              aria-describedby={errors.price ? "err-price" : "price-help"}
              className="max-w-40"
            />
            <FieldError id="err-price" msg={errors.price} />
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" checked={draft.negotiable} onChange={(e) => set("negotiable", e.target.checked)} className="h-5 w-5 accent-[var(--link)]" />
              Price is negotiable
            </label>
            <p id="price-help" className="text-sm text-muted-foreground">Paid in person. No payments in the app.</p>
            {hint && (
              <p className="rounded-sm border-l-4 border-info bg-muted px-3 py-2 text-sm">
                Other listings of this book: average {hint.avg} kr (lowest {hint.min} kr, highest {hint.max} kr), based on {hint.count} listings.
              </p>
            )}
          </div>
        )}
      </fieldset>

      <div>
        <Label htmlFor="cond">Condition</Label>
        <select id="cond" value={draft.condition} onChange={(e) => set("condition", e.target.value)} className={selectClass} aria-invalid={errors.condition != null}>
          <option value="">Choose…</option>
          {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <FieldError id="err-cond" msg={errors.condition} />
      </div>

      <div>
        <Label htmlFor="marks">Notes and highlighting in the book</Label>
        <select id="marks" value={draft.markings} onChange={(e) => set("markings", e.target.value)} className={selectClass} aria-invalid={errors.markings != null}>
          <option value="">Choose…</option>
          {markingOptions.map((m) => <option key={m}>{m}</option>)}
        </select>
        <FieldError id="err-marks" msg={errors.markings} />
      </div>

      <div>
        <Label htmlFor="ed">Edition you own</Label>
        <Input id="ed" value={draft.editionOwned} maxLength={20} onChange={(e) => set("editionOwned", e.target.value)} className="max-w-40" aria-invalid={errors.editionOwned != null} />
        <FieldError id="err-ed" msg={errors.editionOwned} />
        {isDifferentEdition(draft.editionOwned, book.edition) && (
          <p className="mt-2 flex items-start gap-2 rounded-sm border-l-4 border-warning bg-muted px-3 py-2 text-sm" role="status">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
            Different edition: the course uses the {book.edition} edition. Buyers will see a "Different edition" label.
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="note">Note (optional)</Label>
        <Textarea
          id="note"
          value={draft.note}
          maxLength={NOTE_MAX}
          onChange={(e) => set("note", e.target.value)}
          aria-invalid={errors.note != null}
          aria-describedby="note-help"
        />
        <p id="note-help" className="mt-1 text-sm text-muted-foreground">
          {draft.note.length}/{NOTE_MAX} characters. No emails, phone numbers or web links: buyers contact you through bookings.
        </p>
        <FieldError id="err-note" msg={errors.note} />
      </div>
    </div>
  );
}

export type EditorSlot = { id: string; startsAt: string; durationMin: number; place: string; booked?: boolean };

/**
 * List of slots plus an "add slot" form (Stockholm time). The parent decides what add/remove do
 * (local draft list in the New listing flow, the store when editing) and returns an error or null.
 */
export function SlotEditor({
  slots, onAdd, onRemove,
}: {
  slots: EditorSlot[];
  onAdd: (d: SlotDraft) => string | null;
  onRemove: (id: string) => string | null;
}) {
  const [d, setD] = useState<SlotDraft>({ date: "", time: "", durationMin: 30, place: "" });
  const [error, setError] = useState<string | null>(null);
  const minDate = stockholmDateInput(now());
  const maxDate = stockholmDateInput(now() + SLOT_MAX_DAYS_AHEAD * 24 * 3600_000);

  const add = () => {
    const err = onAdd(d);
    setError(err);
    if (!err) setD({ ...d, time: "" }); // keep date/place for quick repeat entries
  };

  return (
    <div className="space-y-4">
      {slots.length === 0 ? <p className="text-muted-foreground">No time slots yet.</p> : (
        <ul className="divide-y rounded-md border">
          {[...slots].sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map((s) => {
            const past = Date.parse(s.startsAt) <= now();
            return (
              <li key={s.id} className="flex min-h-11 items-center justify-between gap-3 p-3">
                <span>
                  <span className="block font-semibold">{formatDateTime(s.startsAt)} ({formatTimeRange(s.startsAt, s.durationMin)})</span>
                  <span className="text-sm text-muted-foreground">{s.place}{s.booked ? " · Booked" : ""}{past ? " · Past" : ""}</span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove slot ${formatDateTime(s.startsAt)}`}
                  disabled={s.booked}
                  title={s.booked ? "Booked slots can't be deleted" : undefined}
                  onClick={() => setError(onRemove(s.id))}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      <fieldset className="rounded-md border p-4">
        <legend className="px-1 text-sm font-semibold">Add a time slot (Stockholm time)</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="slot-date">Date</Label>
            <Input id="slot-date" type="date" min={minDate} max={maxDate} value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="slot-time">Start</Label>
            <Input id="slot-time" type="time" step={900} value={d.time} onChange={(e) => setD({ ...d, time: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="slot-len">Length</Label>
            <select id="slot-len" value={d.durationMin} onChange={(e) => setD({ ...d, durationMin: e.target.value === "15" ? 15 : 30 })} className={selectClass}>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
            </select>
          </div>
        </div>
        <div className="mt-3">
          <Label htmlFor="slot-place">Meeting place on campus</Label>
          <Input id="slot-place" list="place-suggestions" maxLength={PLACE_MAX} value={d.place} onChange={(e) => setD({ ...d, place: e.target.value })} />
          <datalist id="place-suggestions">{PLACES.map((p) => <option key={p} value={p} />)}</datalist>
        </div>
        {error && <p role="alert" className="mt-2 text-sm font-semibold text-error-text">{error}</p>}
        <p className="mt-2 text-sm text-muted-foreground">From now up to {SLOT_MAX_DAYS_AHEAD} days ahead.</p>
        <Button type="button" variant="outline" className="mt-3" onClick={add}><Plus aria-hidden /> Add time slot</Button>
      </fieldset>
    </div>
  );
}
