// Bell in the header: in-app notifications for the signed-in user, plus a link to simulated emails.
import { useNavigate } from "@tanstack/react-router";
import { Bell, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { setEmailDrawerOpen } from "@/lib/email-drawer";
import { formatDateTime } from "@/lib/format";
import { markRead, notificationsFor } from "@/lib/moderation";
import { useAppState } from "@/lib/store";

export function NotificationBell() {
  const s = useAppState(); // re-render on store changes
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const meId = s.currentUserId;
  if (!meId) return null;
  const list = notificationsFor(meId);
  const unread = list.filter((n) => !n.read).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications, ${unread} unread`}>
          <Bell className="h-5 w-5" aria-hidden />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-5 rounded-full bg-primary px-1 text-center text-xs font-bold text-primary-foreground" aria-hidden>
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <p className="font-semibold">Notifications</p>
          {unread > 0 && <Button size="sm" variant="ghost" onClick={() => markRead(meId)}>Mark all read</Button>}
        </div>
        <ul className="max-h-96 overflow-y-auto">
          {list.length === 0 && <li className="p-3 text-sm text-muted-foreground">Nothing yet.</li>}
          {list.slice(0, 30).map((n) => (
            <li key={n.id} className="border-b last:border-b-0">
              <button
                type="button"
                className={`block w-full p-3 text-left hover:bg-muted ${n.read ? "" : "border-l-4 border-primary"}`}
                onClick={() => {
                  markRead(meId, n.id);
                  setOpen(false);
                  if (n.bookingId) navigate({ to: "/bookings/$bookingId", params: { bookingId: n.bookingId } });
                }}
              >
                <span className="block text-sm font-semibold">{n.title}</span>
                <span className="block text-sm">{n.body}</span>
                <span className="block text-xs text-muted-foreground">{formatDateTime(n.createdAt)}{n.email ? " · also emailed (simulated)" : ""}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="border-t p-2">
          <Button size="sm" variant="outline" className="w-full" onClick={() => { setOpen(false); setEmailDrawerOpen(true); }}>
            <Mail aria-hidden /> Simulated emails
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
