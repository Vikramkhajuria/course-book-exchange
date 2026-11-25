import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/components/app/head";
import { currentUserId, getState, setNickname } from "@/lib/store";
import { NICKNAME_RULE } from "@/lib/validation";

export const Route = createFileRoute("/welcome")({
  head: () => pageHead("Choose a nickname", "Pick the nickname other students will see."),
  component: Welcome,
});

/** Nickname setup, shown once after the first login. Saves to the local store. */
function Welcome() {
  const navigate = useNavigate();
  const [nick, setNick] = useState("");
  const [error, setError] = useState<string | null>(null);
  const valid = NICKNAME_RULE.test(nick);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = currentUserId();
    if (!valid || !id) return;
    // Nicknames must be unique (ignoring case) so students can tell each other apart.
    const taken = getState().users.some((u) => u.id !== id && u.nickname.toLowerCase() === nick.toLowerCase());
    if (taken) return setError("That nickname is taken. Try another one.");
    setNickname(id, nick);
    navigate({ to: "/" });
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
      <h1 className="text-2xl">Welcome! Choose a nickname</h1>
      <p className="mt-2 text-muted-foreground">Other students see only your nickname, never your name or email.</p>
      <form className="mt-6 space-y-3" onSubmit={submit}>
        <Label htmlFor="nick">Nickname</Label>
        <Input id="nick" value={nick} onChange={(e) => { setNick(e.target.value); setError(null); }} maxLength={20} aria-describedby="nick-help" aria-invalid={error != null} />
        <p id="nick-help" className="text-sm text-muted-foreground">3–20 characters: letters, numbers, _ . -</p>
        {error && <p role="alert" className="text-sm font-semibold text-error-text">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={!valid}>Continue</Button>
      </form>
    </div>
  );
}
