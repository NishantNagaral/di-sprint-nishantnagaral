import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon, PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/household")({
  head: () => ({
    meta: [
      { title: "Household | Gokula Fresh Dairy" },
      { name: "description", content: "See your milk deliveries, pause days and monthly bill." },
      { property: "og:title", content: "Household | Gokula Fresh Dairy" },
      { property: "og:description", content: "See your milk deliveries, pause days and monthly bill." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <PageShell title="Household">
      <ComingSoon text="Your deliveries, pauses and monthly bill will appear here." />
    </PageShell>
  );
}
