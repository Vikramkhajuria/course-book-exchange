// "Simulated emails" drawer: shows the emails the real service would send. Nothing is sent.
// Opened from the bell and from the demo panel (open state in src/lib/email-drawer.ts).
import { Mail } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { setEmailDrawerOpen, useEmailDrawerOpen } from "@/lib/email-drawer";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export function EmailDrawer() {
  const isOpen = useEmailDrawerOpen();
  const [everyone, setEveryone] = useState(false);
  const meId = useStore((s) => s.currentUserId);
  const users = useStore((s) => s.users);
  const notifications = useStore((s) => s.notifications);
  const emails = notifications
    .filter((n) => n.email && (everyone || n.userId === meId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <Sheet open={isOpen} onOpenChange={setEmailDrawerOpen}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2"><Mail className="h-5 w-5" aria-hidden /> Simulated emails</SheetTitle>
          <SheetDescription>What the real service would email. In this prototype nothing is sent.</SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" checked={everyone} onChange={(e) => setEveryone(e.target.checked)} className="h-4 w-4 accent-[var(--link)]" />
            Show emails to all users (demo only)
          </label>
          {emails.length === 0 && <p className="mt-4 text-muted-foreground">No emails yet.</p>}
          <ul className="mt-2 space-y-3">
            {emails.map((n) => (
              <li key={n.id} className="rounded-md border bg-card p-3 shadow-card">
                <p className="text-xs text-muted-foreground">
                  To: {users.find((u) => u.id === n.userId)?.nickname ?? "a student"} (student email) · {formatDateTime(n.createdAt)}
                </p>
                <p className="mt-1 font-semibold">{n.email?.subject}</p>
                {/* Plain text: React escapes it; line breaks kept with CSS. */}
                <p className="mt-2 whitespace-pre-line break-words text-sm">{n.email?.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
