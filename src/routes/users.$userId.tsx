import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/app/AppShell";
import { ListingCard } from "@/components/app/ListingCard";
import { ReportLink } from "@/components/app/ReportLink";
import { BlockButton } from "@/components/app/BlockButton";
import { pageHead } from "@/components/app/head";
import { activeListings, getUser, me } from "@/lib/sample-queries";
import { useAppState, useHydrated } from "@/lib/store";

export const Route = createFileRoute("/users/$userId")({
  // No notFound(): users created in this browser exist only in localStorage (see listings page).
  loader: ({ params }) => ({ name: getUser(params.userId)?.nickname ?? "Profile" }),
  head: ({ loaderData }) => pageHead(loaderData?.name ?? "Profile", "A student's public profile and listings."),
  component: Profile,
});

/** Minimal public profile: nickname, listings, and a report link. */
function Profile() {
  useAppState(); // re-render on store changes
  const hydrated = useHydrated();
  const { userId } = Route.useParams();
  const user = getUser(userId);
  if (!user) return <Page title="Profile"><p className="text-muted-foreground">{hydrated ? "This user doesn't exist." : "Loading…"}</p></Page>;
  // activeListings() already hides listings when either of us has blocked the other.
  const list = activeListings().filter((l) => l.sellerId === user.id);
  return (
    <Page title={user.nickname}>
      {user.id !== me() && (
        <div className="flex flex-wrap items-center gap-4">
          <ReportLink type="profile" id={user.id} />
          <BlockButton userId={user.id} />
        </div>
      )}
      <h2 className="mt-6 mb-3 text-xl">Listings</h2>
      {list.length === 0 && <p className="text-muted-foreground">No active listings.</p>}
      <div className="grid gap-3 sm:grid-cols-2">{list.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
    </Page>
  );
}
