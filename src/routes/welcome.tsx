import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/components/app/head";

export const Route = createFileRoute("/welcome")({
  head: () => pageHead("Choose a nickname", "Pick the nickname other students will see."),
  component: Welcome,
});

/** Nickname setup, shown once after the first login. */
function Welcome() {
  const navigate = useNavigate();
  const [nick, setNick] = useState("");
  const valid = /^[A-Za-z0-9_.-]{3,20}$/.test(nick);
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <h1 className="text-2xl">Welcome! Choose a nickname</h1>
      <p className="mt-2 text-muted-foreground">Other students see only your nickname, never your name or email.</p>
      <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); if (valid) navigate({ to: "/" }); }}>
        <Label htmlFor="nick">Nickname</Label>
        <Input id="nick" value={nick} onChange={(e) => setNick(e.target.value)} maxLength={20} aria-describedby="nick-help" />
        <p id="nick-help" className="text-sm text-muted-foreground">3–20 characters: letters, numbers, _ . -</p>
        <Button type="submit" size="lg" className="w-full" disabled={!valid}>Continue</Button>
      </form>
    </div>
  );
}
