import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Page } from "@/components/app/AppShell";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { REPORT_DETAILS_MAX, REPORT_REASONS, reportTarget } from "@/lib/moderation";
import { getBook, getListing, getUser, me } from "@/lib/sample-queries";
import { useAppState } from "@/lib/store";

type Search = { type: "listing" | "profile"; id: string };

export const Route = createFileRoute("/report")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    type: s["type"] === "profile" ? "profile" : "listing",
    id: typeof s["id"] === "string" ? s["id"] : "",
  }),
  head: () => pageHead("Report", "Report a listing or a profile."),
  component: Report,
});

/** Report form. Saved in the local store only (no one reviews it in the prototype). */
function Report() {
  useAppState(); // re-render on store changes
  const { type, id } = Route.useSearch();
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const target = type === "listing" ? getBook(getListing(id)?.bookId ?? "")?.title : getUser(id)?.nickname;

  return (
    <Page title={`Report ${type}`}>
      <p className="-mt-4 mb-6 text-muted-foreground">{target ?? "Unknown"}</p>
      <form className="max-w-xl space-y-4 rounded-md border bg-card p-5 shadow-card" onSubmit={(e) => {
        e.preventDefault();
        const err = reportTarget(me(), type, id, reason, details);
        if (err) return void toast.error(err);
        toast("Thanks. Your report is saved (prototype: no one reviews it).");
        router.history.back();
      }}>
        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold">Reason</legend>
          {REPORT_REASONS.map((r) => (
            <label key={r} className="flex min-h-11 items-center gap-3"><input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="h-4 w-4" /> {r}</label>
          ))}
        </fieldset>
        <div><Label htmlFor="details">Details (optional)</Label><Textarea id="details" maxLength={REPORT_DETAILS_MAX} value={details} onChange={(e) => setDetails(e.target.value)} /></div>
        <Button type="submit" size="lg" disabled={!reason}>Send report</Button>
      </form>
    </Page>
  );
}
