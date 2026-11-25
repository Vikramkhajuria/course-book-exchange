import { Link } from "@tanstack/react-router";
import { Flag } from "lucide-react";

/** Link to the report form for a listing or a profile. */
export function ReportLink({ type, id }: { type: "listing" | "profile"; id: string }) {
  return (
    <Link to="/report" search={{ type, id }} className="inline-flex min-h-11 items-center gap-2 text-sm text-link">
      <Flag className="h-4 w-4 text-destructive" aria-hidden /> Report this {type}
    </Link>
  );
}
