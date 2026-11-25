import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/components/app/head";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Sign in", "Sign in to Course Book Swap with a demo student account."),
  component: Login,
});

// Demo accounts for the presentation prototype (real sign-in comes in a later step).
const demo = [
  { name: "Anna", program: "Computer Science" },
  { name: "Omar", program: "Business" },
  { name: "Sofia", program: "Nursing" },
];

function Login() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-primary px-4 py-10 text-center">
        <h1 className="text-3xl text-primary-foreground">Course Book Swap</h1>
        <p className="mt-2 text-primary-foreground">Used course books for HKR students</p>
      </div>
      <div className="mx-auto w-full max-w-md flex-1 px-4 py-8">
        <h2 className="text-xl">Sign in with a demo account</h2>
        <div className="mt-4 space-y-3">
          {demo.map((d) => (
            <Button key={d.name} size="lg" className="w-full justify-between" onClick={() => navigate({ to: "/welcome" })}>
              <span>Continue as {d.name}</span><span className="font-normal">{d.program}</span>
            </Button>
          ))}
        </div>
        <div className="mt-8 rounded-md border bg-card p-4 shadow-card">
          <p className="flex items-center gap-2 font-semibold"><Info className="h-4 w-4 text-info" aria-hidden /> Sign in with student email</p>
          <p className="mt-1 text-sm text-muted-foreground">Coming soon: a one-time code sent to your HKR email.</p>
          <Button variant="outline" className="mt-3 w-full" disabled>Email code (coming soon)</Button>
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">Made by students. Not an official HKR service.</p>
      </div>
    </div>
  );
}
