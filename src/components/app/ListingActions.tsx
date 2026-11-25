// Status badge and the seller's actions on one listing: Edit, Mark as sold, Renew, Delete.
// Used on the listing page and on My listings. The rules themselves live in src/lib/listings.ts.
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteListing, markSold, renewListing, STATUS_LABEL } from "@/lib/listings";
import { me } from "@/lib/sample-queries";
import type { ListingStatus, StoreListing } from "@/lib/store";

const STATUS_BORDER: Record<ListingStatus, string> = {
  active: "border-success",
  reserved: "border-warning",
  sold: "border-info",
  expired: "border-muted-foreground",
};

export function StatusBadge({ status }: { status: ListingStatus }) {
  return (
    <span className={`inline-block rounded-sm border-l-4 bg-muted px-2 py-0.5 text-xs font-semibold ${STATUS_BORDER[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Shows an error as a toast, or the success text. */
const report = (error: string | null, ok: string) => (error ? toast.error(error) : toast(ok));

export function ListingActions({ listing, afterDelete }: { listing: StoreListing; afterDelete?: () => void }) {
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState<"sold" | "delete" | null>(null);
  const { id, status } = listing;

  return (
    <div className="flex flex-wrap gap-2">
      {status === "active" && (
        <Button size="sm" variant="outline" asChild>
          <Link to="/sell" search={{ edit: id }}>Edit</Link>
        </Button>
      )}
      {(status === "active" || status === "reserved") && (
        <Button size="sm" variant="outline" onClick={() => setConfirm("sold")}>Mark as sold</Button>
      )}
      {status === "expired" && (
        <Button size="sm" variant="outline" onClick={() => report(renewListing(id, me()), "Listing renewed for 30 days")}>Renew</Button>
      )}
      <Button size="sm" variant="ghost" className="text-error-text" onClick={() => setConfirm("delete")}>Delete</Button>

      <AlertDialog open={confirm != null} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm === "sold" ? "Mark as sold?" : "Delete this listing?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "sold"
                ? "Buyers will no longer see it. This can't be undone."
                : "The listing and its free time slots are removed. This can't be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirm === "sold") report(markSold(id, me()), "Marked as sold");
                else {
                  const err = deleteListing(id, me());
                  report(err, "Listing deleted");
                  if (!err) (afterDelete ?? (() => navigate({ to: "/my-listings" })))();
                }
              }}
            >
              {confirm === "sold" ? "Mark as sold" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
