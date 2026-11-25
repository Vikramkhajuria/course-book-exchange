import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Page } from "@/components/app/AppShell";
import { pageHead } from "@/components/app/head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getUser, me, myBlockedUserIds } from "@/lib/sample-queries";
import { getState, setNickname, signOut, update } from "@/lib/store";
import { NICKNAME_RULE } from "@/lib/validation";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings", "Nickname, notifications, blocked users and account."),
  component: Settings,
});

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-md border bg-card p-5 shadow-card"><h2 className="mb-4 text-lg">{title}</h2>{children}</section>
);

/** Settings screen. Nickname, blocks and sign-out are saved in the prototype store; toggles are not yet. */
function Settings() {
  const navigate = useNavigate();
  const [nick, setNick] = useState(getUser(me())?.nickname ?? "");
  const [notify, setNotify] = useState({ bookings: true, messages: true, reminders: false });
  const [blocked, setBlocked] = useState(myBlockedUserIds);

  const saveNick = () => {
    if (!NICKNAME_RULE.test(nick)) {
      toast("Nickname: 3–20 characters, letters, numbers, _ . -");
      return;
    }
    const taken = getState().users.some((u) => u.id !== me() && u.nickname.toLowerCase() === nick.toLowerCase());
    if (taken) {
      toast("That nickname is taken.");
      return;
    }
    setNickname(me(), nick);
    toast("Nickname saved");
  };

  const unblock = (id: string) => {
    update((s) => ({ ...s, blocks: s.blocks.filter((b) => !(b.blockerId === me() && b.blockedId === id)) }));
    setBlocked(myBlockedUserIds());
  };

  return (
    <Page title="Settings">
      <div className="space-y-6">
        <Card title="Nickname">
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); saveNick(); }}>
            <Label htmlFor="nick" className="sr-only">Nickname</Label>
            <Input id="nick" value={nick} maxLength={20} onChange={(e) => setNick(e.target.value)} />
            <Button type="submit">Save</Button>
          </form>
        </Card>

        <Card title="Notifications">
          {([["bookings", "New bookings and changes"], ["messages", "New messages"], ["reminders", "Reminder before a meeting"]] as const).map(([k, label]) => (
            <div key={k} className="flex min-h-11 items-center justify-between gap-4">
              <Label htmlFor={`n-${k}`}>{label}</Label>
              <Switch id={`n-${k}`} checked={notify[k]} onCheckedChange={(v) => setNotify({ ...notify, [k]: v })} />
            </div>
          ))}
        </Card>

        <Card title="Blocked users">
          {blocked.length === 0 ? <p className="text-muted-foreground">You haven't blocked anyone.</p> : (
            <ul className="divide-y">
              {blocked.map((id) => (
                <li key={id} className="flex min-h-11 items-center justify-between py-2">
                  <span>{getUser(id)?.nickname}</span>
                  <Button variant="outline" size="sm" onClick={() => unblock(id)}>Unblock</Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Account">
          <p className="mb-4 text-sm text-muted-foreground">
            Read our <Link to="/privacy" className="text-link">Privacy policy</Link> and <Link to="/terms" className="text-link">Terms</Link>.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => { signOut(); navigate({ to: "/login" }); }}>Sign out</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="destructive">Delete account</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>Your listings, bookings and messages will be removed. This can't be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => toast("Sample only: account not deleted.")}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </Card>
      </div>
    </Page>
  );
}
