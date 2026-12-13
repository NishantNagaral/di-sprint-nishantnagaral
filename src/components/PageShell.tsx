import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function PageShell({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-md px-5 pb-10">
      <header className="flex items-center gap-3 py-5">
        <Link
          to="/"
          aria-label="Back to home"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-colors active:bg-accent"
        >
          <ArrowLeft className="size-6" />
        </Link>
        <h1 className="font-display text-2xl font-semibold text-foreground">{title}</h1>
      </header>
      <main>{children}</main>
    </div>
  );
}

export function ComingSoon({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-base text-muted-foreground">
      {text}
    </p>
  );
}
