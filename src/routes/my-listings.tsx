import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/app/AppShell";
import { ListingActions, StatusBadge } from "@/components/app/ListingActions";
import { ListingCard } from "@/components/app/ListingCard";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { MAX_OPEN_LISTINGS, openListingCount } from "@/lib/listings";
import { me, myListings } from "@/lib/sample-queries";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/my-listings")({
  head: () => pageHead("My listings", "Books you are selling or giving away."),
  component: MyListings,
});

function MyListings() {
  useAppState(); // re-render on store changes
  const list = myListings();
  const open = openListingCount(me());
  const atLimit = open >= MAX_OPEN_LISTINGS;
  return (
    <Page title="My listings">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        {atLimit ? (
          <Button size="lg" disabled>New listing</Button>
        ) : (
          <Button asChild size="lg"><Link to="/sell">New listing</Link></Button>
        )}
        <p className="text-sm text-muted-foreground">
          {open} of {MAX_OPEN_LISTINGS} active listings{atLimit && ". Mark one as sold or delete one to add more."}
        </p>
      </div>
      {list.length === 0 && <p className="text-muted-foreground">You have no listings yet.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((l) => (
          <div key={l.id} className="space-y-2">
            <ListingCard listing={l} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={l.status} />
              <ListingActions listing={l} afterDelete={() => {}} />
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}
