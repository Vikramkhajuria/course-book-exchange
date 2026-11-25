import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/app/AppShell";
import { ListingCard } from "@/components/app/ListingCard";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { myListings } from "@/lib/sample-queries";

export const Route = createFileRoute("/my-listings")({
  head: () => pageHead("My listings", "Books you are selling or giving away."),
  component: MyListings,
});

function MyListings() {
  const list = myListings();
  return (
    <Page title="My listings">
      <Button asChild size="lg" className="mb-6"><Link to="/sell">New listing</Link></Button>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((l) => (
          <div key={l.id}>
            <ListingCard listing={l} />
            <p className="mt-1 text-sm text-muted-foreground">Status: {l.status === "active" ? "Active" : "Reserved"}</p>
          </div>
        ))}
      </div>
    </Page>
  );
}
