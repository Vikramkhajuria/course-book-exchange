// Prototype-only UI shown on every page: the "sample data" banner and the floating demo panel.
import { useNavigate } from "@tanstack/react-router";
import { FlaskConical, Mail, RotateCcw, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { setEmailDrawerOpen } from "@/lib/email-drawer";
import { formatDateTime } from "@/lib/format";
import { advanceClock, DEMO_USER_IDS, resetSampleData, signInAs, useStore } from "@/lib/store";

const HOUR = 3600_000;
const FORWARD: [string, number][] = [["+1 hour", HOUR], ["+3 hours", 3 * HOUR], ["+1 day", 24 * HOUR]];

export function PrototypeBanner() {
  return (
    <div role="note" className="border-b bg-band px-4 py-2 text-center text-sm font-semibold text-foreground">
      Prototype with sample data. No real emails or payments.
    </div>
  );
}

/** Small floating panel to switch demo user and reset the data. Sits above the mobile bottom nav. */
export function DemoPanel() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const currentId = useStore((s) => s.currentUserId);
  const offset = useStore((s) => s.clockOffsetMs);
  const users = useStore((s) => s.users);
  const current = users.find((u) => u.id === currentId);
  const demoUsers = DEMO_USER_IDS.map((id) => users.find((u) => u.id === id)).filter((u) => u != null);

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            className="fixed right-4 bottom-20 z-50 shadow-card md:bottom-4"
            aria-label="Open demo panel"
          >
            <FlaskConical className="h-4 w-4" aria-hidden /> Demo
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64">
          <p className="text-xs text-muted-foreground">Signed in as</p>
          <p className="font-semibold">{current ? current.nickname || "(no nickname yet)" : "Nobody"}</p>

          <p className="mt-4 mb-1 text-sm font-semibold">Switch user</p>
          <div className="grid gap-1">
            {demoUsers.map((u) => (
              <Button
                key={u.id}
                size="sm"
                variant={u.id === currentId ? "default" : "ghost"}
                className="justify-start"
                aria-pressed={u.id === currentId}
                onClick={() => {
                  signInAs(u.id);
                  setOpen(false);
                  toast(`Now signed in as ${u.nickname}`);
                }}
              >
                <UserRound className="h-4 w-4" aria-hidden /> {u.nickname}
              </Button>
            ))}
          </div>

          {/* Moves the app's own clock: every rule (expiry, reminders, handover) uses it. */}
          <p className="mt-4 text-sm font-semibold">Fast-forward time</p>
          <p className="text-xs text-muted-foreground">App time: {formatDateTime(new Date(Date.now() + offset).toISOString())} (Stockholm)</p>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {FORWARD.map(([label, ms]) => (
              <Button key={label} size="sm" variant="outline" onClick={() => { advanceClock(ms); toast(`Time moved ${label}`); }}>
                {label}
              </Button>
            ))}
          </div>

          <Button size="sm" variant="outline" className="mt-4 w-full" onClick={() => { setOpen(false); setEmailDrawerOpen(true); }}>
            <Mail className="h-4 w-4" aria-hidden /> Simulated emails
          </Button>
          <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => { setOpen(false); setConfirmReset(true); }}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Reset sample data
          </Button>
        </PopoverContent>
      </Popover>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset sample data?</AlertDialogTitle>
            <AlertDialogDescription>
              Everything you changed in this browser (listings, bookings, messages) goes back to the original sample data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                resetSampleData();
                navigate({ to: "/" });
                toast("Sample data reset");
              }}
            >
              Reset
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
