// "Block" / "Unblock" for another user, with a confirmation that explains what blocking does.
import { Ban } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { blockUser, hasBlocked, unblockUser } from "@/lib/moderation";
import { getUser, me } from "@/lib/sample-queries";

export function BlockButton({ userId }: { userId: string }) {
  const name = getUser(userId)?.nickname ?? "this user";
  if (userId === me()) return null;

  if (hasBlocked(me(), userId)) {
    return (
      <Button variant="outline" size="sm" onClick={() => { unblockUser(me(), userId); toast(`${name} unblocked`); }}>
        Unblock {name}
      </Button>
    );
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" className="min-h-11 text-error-text"><Ban className="h-4 w-4" aria-hidden /> Block {name}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Block {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            You won't see each other's listings and can't book each other. Any open bookings between you are cancelled now.
            You can unblock in Settings.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              const err = blockUser(me(), userId);
              if (err) toast.error(err);
              else toast(`${name} blocked`);
            }}
          >
            Block
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
