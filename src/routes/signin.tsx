import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { PasswordField } from "@/components/auth/PasswordField";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { homePathFor, validateSignIn } from "@/lib/auth";
import { signIn } from "@/lib/auth-data";
import { saveSession, useSession } from "@/lib/session";

const description =
  "Sign in to see your milk deliveries, run the morning round or check the bills.";

export const Route = createFileRoute("/signin")({
  head: () => ({
    meta: [
      { title: "Sign in | Gokula Fresh Dairy" },
      { name: "description", content: description },
      { property: "og:title", content: "Sign in | Gokula Fresh Dairy" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignInPage,
});

const demoAccounts = [
  { who: "Household", email: "khan@gokula-demo.com" },
  { who: "Delivery staff", email: "staff@gokula-demo.com" },
  { who: "Owner", email: "owner@gokula-demo.com" },
];

function SignInPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { ready, session } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (ready && session) void navigate({ to: homePathFor(session.role), replace: true });
  }, [ready, session, navigate]);

  const signInMutation = useMutation({
    mutationFn: () => signIn(email, password),
    onSuccess: (next) => {
      queryClient.clear();
      saveSession(next);
      void navigate({ to: homePathFor(next.role), replace: true });
    },
    onError: (failure) => setProblem(failure.message),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = validateSignIn(email, password);
    setProblem(invalid);
    if (!invalid) signInMutation.mutate();
  }

  return (
    <PageShell title="Sign in">
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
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
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />
        {problem ? (
          <p role="alert" className="text-base text-destructive">
            {problem}
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={signInMutation.isPending}
          className="h-14 w-full rounded-2xl text-lg"
        >
          {signInMutation.isPending ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-center text-base text-muted-foreground">
          New household?{" "}
          <Link to="/signup" className="font-semibold text-primary underline underline-offset-4">
            Create account
          </Link>
        </p>
      </form>

      <section className="mt-8 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-display text-xl font-semibold text-foreground">Demo accounts</h2>
        <p className="mt-1 text-base text-muted-foreground">
          Password for all three: <span className="font-semibold">Gokula@2026</span>
        </p>
        <ul className="mt-3 flex flex-col gap-3">
          {demoAccounts.map(({ who, email: address }) => (
            <li key={address}>
              <button
                type="button"
                onClick={() => {
                  setEmail(address);
                  setPassword("Gokula@2026");
                  setProblem(null);
                }}
                className="w-full rounded-2xl bg-primary-soft px-4 py-3 text-left"
              >
                <span className="block text-base font-semibold text-foreground">{who}</span>
                <span className="block text-base text-muted-foreground">{address}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
