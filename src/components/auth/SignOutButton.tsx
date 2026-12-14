import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { clearSession, useSession } from "@/lib/session";

/** Shown only while someone is signed in. Clears cached data so the next person never sees it. */
export function SignOutButton({ className }: { className?: string }) {
  const { session } = useSession();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  if (!session) return null;

  return (
    <Button
      type="button"
      variant="secondary"
      title={`Signed in as ${session.email}`}
      className={className}
      onClick={() => {
        clearSession();
        queryClient.clear();
        void navigate({ to: "/signin", replace: true });
      }}
    >
      <LogOut />
      Sign out
    </Button>
  );
}
