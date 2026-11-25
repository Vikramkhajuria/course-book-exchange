import { createFileRoute, notFound } from "@tanstack/react-router";
import { Page } from "@/components/app/AppShell";
import { ListingCard } from "@/components/app/ListingCard";
import { ReportLink } from "@/components/app/ReportLink";
import { pageHead } from "@/components/app/head";
import { activeListings, getUser } from "@/lib/sample-queries";

export const Route = createFileRoute("/users/$userId")({
  loader: ({ params }) => {
    const user = getUser(params.userId);
    if (!user) throw notFound();
    return { user };
  },
  head: ({ loaderData }) => pageHead(loaderData?.user.nickname ?? "Profile", "A student's public profile and listings."),
  component: Profile,
});

/** Minimal public profile: nickname, listings, and a report link. */
function Profile() {
  const { user } = Route.useLoaderData();
  const list = activeListings().filter((l) => l.sellerId === user.id);
  return (
    <Page title={user.nickname}>
      <ReportLink type="profile" id={user.id} />
      <h2 className="mt-6 mb-3 text-xl">Listings</h2>
      <div className="grid gap-3 sm:grid-cols-2">{list.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
    </Page>
  );
}
