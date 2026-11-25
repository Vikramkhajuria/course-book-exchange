// Shared page frame: header, main navigation (top on desktop, bottom bar on mobile) and footer.
import { Link, Outlet } from "@tanstack/react-router";
import { BookOpen, CalendarCheck, Home, PlusCircle, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { NotificationBell } from "@/components/app/NotificationBell";

const nav = [
  { to: "/", label: "Home", icon: Home },
  { to: "/sell", label: "Sell", icon: PlusCircle },
  { to: "/my-listings", label: "My listings", icon: BookOpen },
  { to: "/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="font-heading text-lg font-bold text-foreground">
            <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-primary" aria-hidden />
            Course Book Swap
          </Link>
          <div className="flex items-center gap-1">
            <nav aria-label="Main" className="hidden gap-1 md:flex">
              {nav.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  className="rounded-md px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted data-[status=active]:bg-primary"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
            {/* Shown on all screen sizes */}
            <NotificationBell />
          </div>
        </div>
      </header>

      <main className="flex-1 pb-24 md:pb-0">{children ?? <Outlet />}</main>

      <footer className="bg-band">
        <div className="mx-auto max-w-5xl px-4 py-6 pb-24 text-sm text-muted-foreground md:pb-6">
          <p>Made by students. Not an official HKR service.</p>
          <p className="mt-2 flex gap-4">
            <Link to="/privacy" className="font-semibold text-link-on-band underline">Privacy</Link>
            <Link to="/terms" className="font-semibold text-link-on-band underline">Terms</Link>
          </p>
        </div>
      </footer>

      {/* Mobile bottom navigation with large touch targets */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card md:hidden">
        {nav.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/" }}
            className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-foreground data-[status=active]:bg-primary"
          >
            <Icon className="h-5 w-5" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Consistent page container + heading. */
export function Page({ title, children, back }: { title: string; children: ReactNode; back?: ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      {back}
      <h1 className="mb-6 text-2xl md:text-3xl">{title}</h1>
      {children}
    </div>
  );
}
