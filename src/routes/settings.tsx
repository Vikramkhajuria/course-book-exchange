import { createFileRoute, Link } from "@tanstack/react-router";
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
import { blockedUserIds, CURRENT_USER_ID } from "@/data/sample";
import { getUser } from "@/lib/sample-queries";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings", "Nickname, notifications, blocked users and account."),
  component: Settings,
});

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-md border bg-card p-5 shadow-card"><h2 className="mb-4 text-lg">{title}</h2>{children}</section>
);

/** Settings screen. Step 1: changes are local only and not saved. */
function Settings() {
  const [nick, setNick] = useState(getUser(CURRENT_USER_ID)?.nickname ?? "");
  const [notify, setNotify] = useState({ bookings: true, messages: true, reminders: false });
  const [blocked, setBlocked] = useState(blockedUserIds);

  return (
    <Page title="Settings">
      <div className="space-y-6">
        <Card title="Nickname">
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); toast("Sample only: nickname not saved yet."); }}>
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
                  <Button variant="outline" size="sm" onClick={() => setBlocked(blocked.filter((b) => b !== id))}>Unblock</Button>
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
            <Button variant="outline" asChild><Link to="/login">Sign out</Link></Button>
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
