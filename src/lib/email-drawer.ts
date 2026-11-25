// Open/closed state of the "Simulated emails" drawer, shared by the bell, the demo panel and the drawer.
import { useSyncExternalStore } from "react";

let open = false;
const listeners = new Set<() => void>();

export function setEmailDrawerOpen(v: boolean) {
  open = v;
  for (const l of listeners) l();
}

export const useEmailDrawerOpen = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => open,
    () => false,
  );
