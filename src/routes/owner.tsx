import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon, PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/owner")({
  head: () => ({
    meta: [
      { title: "Owner | Gokula Fresh Dairy" },
      { name: "description", content: "Subscriptions, deliveries and monthly billing for the dairy owner." },
      { property: "og:title", content: "Owner | Gokula Fresh Dairy" },
      { property: "og:description", content: "Subscriptions, deliveries and monthly billing for the dairy owner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <PageShell title="Owner">
      <ComingSoon text="Households, deliveries and billing will appear here." />
    </PageShell>
  );
}
