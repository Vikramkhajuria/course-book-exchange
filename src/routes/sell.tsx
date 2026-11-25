import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Page } from "@/components/app/AppShell";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { courses } from "@/data/sample";
import { booksForCourse, getBook, getCourse } from "@/lib/sample-queries";

export const Route = createFileRoute("/sell")({
  head: () => pageHead("New listing", "List a used course book in four guided steps."),
  component: NewListing,
});

const STEPS = ["Course", "Book", "Details", "Time slots"] as const;
const CONDITIONS = ["Like new", "Good", "Fair", "Worn"];

/** Guided flow: course -> book -> details -> slots. Sample only, nothing is saved. */
function NewListing() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [courseCode, setCourseCode] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [bookId, setBookId] = useState("");
  const [free, setFree] = useState(false);
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("Good");
  const [description, setDescription] = useState("");
  const [slots, setSlots] = useState([{ when: "", place: "" }]);

  const canNext = [!!courseCode, !!bookId, free || Number(price) > 0, slots.some((s) => s.when && s.place)][step];
  const filtered = courses.filter((c) => `${c.code} ${c.name}`.toLowerCase().includes(courseFilter.toLowerCase()));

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
                  <button type="button" onClick={() => { setCourseCode(c.code); setBookId(""); }} className={`w-full min-h-11 rounded-md border p-3 text-left ${courseCode === c.code ? "border-primary-hover bg-muted" : ""}`}>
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
              <button key={b.id} type="button" onClick={() => setBookId(b.id)} className={`block w-full min-h-11 rounded-md border p-3 text-left ${bookId === b.id ? "border-primary-hover bg-muted" : ""}`}>
                <span className="block font-semibold">{b.title}</span><span className="text-sm text-muted-foreground">{b.authors} · {b.edition} ed.</span>
              </button>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <p className="font-semibold">{getBook(bookId)?.title}</p>
            <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} className="h-5 w-5" /> Give it away for free</label>
            {!free && (<div><Label htmlFor="price">Price (kr)</Label><Input id="price" type="number" min={1} max={5000} value={price} onChange={(e) => setPrice(e.target.value)} /><p className="mt-1 text-sm text-muted-foreground">Paid in person. No payments in the app.</p></div>)}
            <div><Label htmlFor="cond">Condition</Label>
              <select id="cond" value={condition} onChange={(e) => setCondition(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-input bg-card px-3">
                {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
              </select></div>
            <div><Label htmlFor="desc">Description (optional)</Label><Textarea id="desc" maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <p className="font-semibold">When and where can buyers meet you? (Stockholm time)</p>
            {slots.map((s, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <Input aria-label={`Slot ${i + 1} time`} type="datetime-local" value={s.when} onChange={(e) => setSlots(slots.map((x, j) => j === i ? { ...x, when: e.target.value } : x))} />
                <Input aria-label={`Slot ${i + 1} place`} placeholder="Place on campus" value={s.place} onChange={(e) => setSlots(slots.map((x, j) => j === i ? { ...x, place: e.target.value } : x))} />
                <Button variant="ghost" size="icon" aria-label="Remove slot" disabled={slots.length === 1} onClick={() => setSlots(slots.filter((_, j) => j !== i))}><Trash2 /></Button>
              </div>
            ))}
            <Button variant="outline" onClick={() => setSlots([...slots, { when: "", place: "" }])}><Plus /> Add time slot</Button>
          </div>
        )}

        <div className="mt-6 flex justify-between gap-3">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
          {step < 3 ? (
            <Button disabled={!canNext} onClick={() => setStep(step + 1)}>Next</Button>
          ) : (
            <Button disabled={!canNext} onClick={() => { toast("Sample only: saving listings comes in a later step."); navigate({ to: "/my-listings" }); }}>Publish listing</Button>
          )}
        </div>
      </div>
    </Page>
  );
}
