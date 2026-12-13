import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon, PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/staff")({
  head: () => ({
    meta: [
      { title: "Delivery Staff | Gokula Fresh Dairy" },
      { name: "description", content: "Today's morning delivery round for Gokula Fresh Dairy staff." },
      { property: "og:title", content: "Delivery Staff | Gokula Fresh Dairy" },
      { property: "og:description", content: "Today's morning delivery round for Gokula Fresh Dairy staff." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <PageShell title="Delivery Staff">
      <ComingSoon text="Today's delivery round will appear here." />
    </PageShell>
  );
}
