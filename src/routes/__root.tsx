import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Fragment, useEffect, type ReactNode } from "react";

import "@fontsource/open-sans/400.css";
import "@fontsource/open-sans/600.css";
import "@fontsource/open-sans/700.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import appCss from "../styles.css?url";
import { AppShell } from "@/components/app/AppShell";
import { DemoPanel, PrototypeBanner } from "@/components/app/PrototypeChrome";
import { EmailDrawer } from "@/components/app/EmailDrawer";
import { Toaster } from "@/components/ui/sonner";
import { getState, hydrateStore, useHydrated, useSessionKey } from "@/lib/store";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Course Book Swap" },
      { name: "description", content: "Buy and sell used course books with other HKR students." },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Pages that work without signing in. */
const PUBLIC_PATHS = new Set(["/login", "/privacy", "/terms"]);

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  // Login and nickname setup are shown without the app navigation.
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const bare = pathname === "/login" || pathname === "/welcome";

  // Prototype store: load saved data from localStorage once, after the first render.
  useEffect(() => hydrateStore(), []);
  const hydrated = useHydrated();
  const sessionKey = useSessionKey();

  // When saved data loads, the user switches or data is reset: re-run route loaders.
  useEffect(() => {
    void router.invalidate();
  }, [sessionKey, router]);

  // Simulated auth guard: signed-out users go to /login, users without a nickname to /welcome.
  useEffect(() => {
    if (!hydrated) return;
    const s = getState();
    const user = s.users.find((u) => u.id === s.currentUserId);
    if (!user && !PUBLIC_PATHS.has(pathname)) void router.navigate({ to: "/login", replace: true });
    else if (user && !user.nickname && pathname !== "/welcome") void router.navigate({ to: "/welcome", replace: true });
  }, [hydrated, sessionKey, pathname, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        <PrototypeBanner />
        {/* Keyed so screens that read the store directly remount on user switch / reset. */}
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Fragment key={sessionKey}>{bare ? <Outlet /> : <AppShell />}</Fragment>
      </div>
      <DemoPanel />
      <EmailDrawer />
      <Toaster />
    </QueryClientProvider>
  );
}
