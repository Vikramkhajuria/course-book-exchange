import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Info, MailCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/components/app/head";
import { DEMO_USER_IDS, getState, signInAs, signInWithEmail } from "@/lib/store";
import { checkStudentEmail, DEMO_CODE, STUDENT_DOMAIN } from "@/lib/validation";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Sign in", "Sign in to Course Book Swap with your HKR student email."),
  component: Login,
});

/**
 * Simulated sign-in. Step 1: student email (validated). Step 2: one-time code.
 * No email is sent: the prototype shows the code on screen.
 */
function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null); // normalised email once the "code" is sent
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkStudentEmail(email);
    if (!res.ok) return setError(res.error);
    setError(null);
    setSentTo(res.email);
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sentTo) return;
    if (code.trim() !== DEMO_CODE) return setError("That code is not right. Check the hint below.");
    const user = signInWithEmail(sentTo);
    // New accounts pick a nickname first.
    navigate({ to: user.nickname ? "/" : "/welcome" });
  };

  const demoUsers = DEMO_USER_IDS.map((id) => getState().users.find((u) => u.id === id)).filter((u) => u != null);

  return (
    <div className="flex flex-1 flex-col">
      <div className="bg-primary px-4 py-10 text-center">
        <h1 className="text-3xl text-primary-foreground">Course Book Swap</h1>
        <p className="mt-2 text-primary-foreground">Used course books for HKR students</p>
      </div>
      <div className="mx-auto w-full max-w-md flex-1 px-4 py-8">
        <section className="rounded-md border bg-card p-5 shadow-card">
          <h2 className="text-xl">Sign in with your student email</h2>

          {sentTo == null ? (
            <form className="mt-4 space-y-2" onSubmit={sendCode} noValidate>
              <Label htmlFor="email">Student email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder={`name${STUDENT_DOMAIN}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error != null}
                aria-describedby={error ? "login-error" : undefined}
              />
              {error && <p id="login-error" role="alert" className="text-sm font-semibold text-error-text">{error}</p>}
              <Button type="submit" className="w-full">Send code</Button>
            </form>
          ) : (
            <form className="mt-4 space-y-2" onSubmit={verify} noValidate>
              <p className="flex items-center gap-2 font-semibold" role="status">
                <MailCheck className="h-4 w-4 text-info" aria-hidden /> Code sent (simulated)
              </p>
              <p className="text-sm text-muted-foreground">We would email a code to {sentTo}.</p>
              <p className="rounded-sm border-l-4 border-info bg-muted px-3 py-2 text-sm">Prototype: the code is {DEMO_CODE}</p>
              <Label htmlFor="code">One-time code</Label>
              <Input
                id="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                aria-invalid={error != null}
                aria-describedby={error ? "login-error" : undefined}
              />
              {error && <p id="login-error" role="alert" className="text-sm font-semibold text-error-text">{error}</p>}
              <Button type="submit" className="w-full" disabled={code.length !== 6}>Sign in</Button>
              <Button type="button" variant="ghost" className="w-full" onClick={() => { setSentTo(null); setCode(""); setError(null); }}>
                Use another email
              </Button>
            </form>
          )}
        </section>

        <h2 className="mt-8 flex items-center gap-2 text-lg"><Info className="h-4 w-4 text-info" aria-hidden /> Or try a demo account</h2>
        <div className="mt-3 space-y-3">
          {demoUsers.map((u) => (
            <Button
              key={u.id}
              size="lg"
              variant="outline"
              className="w-full justify-between"
              onClick={() => { signInAs(u.id); navigate({ to: "/" }); }}
            >
              <span>Try demo as {u.nickname}</span><span className="font-normal">{u.program}</span>
            </Button>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">Made by students. Not an official HKR service.</p>
      </div>
    </div>
  );
}
