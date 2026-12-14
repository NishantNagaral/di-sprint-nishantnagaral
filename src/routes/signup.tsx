import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { PasswordField } from "@/components/auth/PasswordField";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { homePathFor, validateSignUp } from "@/lib/auth";
import { signUp, unclaimedHouseholdsQuery } from "@/lib/auth-data";
import { saveSession, useSession } from "@/lib/session";

const description = "Create a household account to pause deliveries and see your bill.";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create account | Gokula Fresh Dairy" },
      { name: "description", content: description },
      { property: "og:title", content: "Create account | Gokula Fresh Dairy" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { ready, session } = useSession();
  const households = useQuery(unclaimedHouseholdsQuery());
  const [householdId, setHouseholdId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (ready && session) void navigate({ to: homePathFor(session.role), replace: true });
  }, [ready, session, navigate]);

  const signUpMutation = useMutation({
    mutationFn: () => signUp(email, password, householdId),
    onSuccess: (next) => {
      queryClient.clear();
      saveSession(next);
      void navigate({ to: homePathFor(next.role), replace: true });
    },
    onError: (failure) => setProblem(failure.message),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = validateSignUp({ householdId, email, password, confirm });
    setProblem(invalid);
    if (!invalid) signUpMutation.mutate();
  }

  const noneLeft = households.data?.length === 0;

  return (
    <PageShell title="Create account">
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="household" className="text-base">
            Your household
          </Label>
          <Select value={householdId} onValueChange={setHouseholdId}>
            <SelectTrigger
              id="household"
              aria-label="Your household"
              className="h-14 rounded-2xl bg-card text-lg"
            >
              <SelectValue
                placeholder={households.isPending ? "Loading…" : "Choose your household"}
              />
            </SelectTrigger>
            <SelectContent>
              {households.data?.map((item) => (
                <SelectItem key={item.id} value={item.id} className="py-3 text-lg">
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {households.error ? (
            <p role="alert" className="text-base text-destructive">
              {households.error.message}
            </p>
          ) : null}
          {noneLeft ? (
            <p className="text-base text-muted-foreground">
              Every household already has an account. Sign in instead.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-base">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-14 rounded-2xl bg-card text-lg"
          />
        </div>
        <PasswordField
          id="password"
          label="Password (at least 6 characters)"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
        />
        <PasswordField
          id="confirm"
          label="Confirm password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
        />

        {problem ? (
          <p role="alert" className="text-base text-destructive">
            {problem}
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={signUpMutation.isPending || noneLeft}
          className="h-14 w-full rounded-2xl text-lg"
        >
          {signUpMutation.isPending ? "Creating account…" : "Create account"}
        </Button>
        <p className="text-center text-base text-muted-foreground">
          Already have an account?{" "}
          <Link to="/signin" className="font-semibold text-primary underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </form>
    </PageShell>
  );
}
