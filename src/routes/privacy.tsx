import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/app/AppShell";
import { pageHead } from "@/components/app/head";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy", "How Course Book Swap handles your data."),
  component: () => (
    <Page title="Privacy">
      <div className="max-w-2xl space-y-4">
        <p>Course Book Swap is a student prototype. It is not an official HKR service.</p>
        <h2 className="text-xl">What we store</h2>
        <p>Your nickname, your listings, your time slots, your bookings and the messages you send about a booking.</p>
        <h2 className="text-xl">Who can see it</h2>
        <p>Other signed-in students see your nickname and your listings. Messages are only visible to the buyer and seller of that booking.</p>
        <h2 className="text-xl">Payments</h2>
        <p>The app never handles money or card details. You pay in person when you meet.</p>
        <h2 className="text-xl">Deleting your data</h2>
        <p>You can delete your account in Settings. This removes your listings, bookings and messages.</p>
      </div>
    </Page>
  ),
});
