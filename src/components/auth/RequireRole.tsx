import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { canOpen, type Role } from "@/lib/auth";
import { useSession } from "@/lib/session";

/** Shows its page only to a signed-in person with this role; everyone else goes to /signin. */
export function RequireRole({ allow, children }: { allow: Role; children: ReactNode }) {
  const { ready, session } = useSession();
  const navigate = useNavigate();
  const allowed = canOpen(session, allow);

  useEffect(() => {
    if (ready && !allowed) void navigate({ to: "/signin", replace: true });
  }, [ready, allowed, navigate]);

  if (!ready || !allowed) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md items-center justify-center px-5">
        <p role="status" className="text-base text-muted-foreground">
          Checking your sign-in…
        </p>
      </div>
    );
  }
  return <>{children}</>;
}
