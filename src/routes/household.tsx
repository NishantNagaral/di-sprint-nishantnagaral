import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { RequireRole } from "@/components/auth/RequireRole";
import { BillCard } from "@/components/household/BillCard";
import { DeliveryList } from "@/components/household/DeliveryList";
import { PauseSection } from "@/components/household/PauseSection";
import { PageShell } from "@/components/PageShell";
import { useToday } from "@/hooks/use-today";
import { formatLitres, formatRupees, monthStart } from "@/lib/format";
import { householdMonthQuery, householdsQuery, type Household } from "@/lib/household-data";
import { buildDeliveryDays } from "@/lib/pauses";
import { useSession } from "@/lib/session";

const description = "See your milk deliveries, pause days and monthly bill.";

export const Route = createFileRoute("/household")({
  head: () => ({
    meta: [
      { title: "Household | Gokula Fresh Dairy" },
      { name: "description", content: description },
      { property: "og:title", content: "Household | Gokula Fresh Dairy" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HouseholdPage,
});

function HouseholdPage() {
  return (
    <RequireRole allow="household">
      <HouseholdHome />
    </RequireRole>
  );
}

function HouseholdHome() {
  const { session } = useSession();
  const today = useToday();
  const households = useQuery(householdsQuery());
  const selected = households.data?.find((item) => item.id === session?.householdId);

  return (
    <PageShell title="Household">
      <div className="flex flex-col gap-6">
        {households.isPending ? <p className="text-base text-muted-foreground">Loading…</p> : null}
        {households.error ? (
          <p role="alert" className="text-base text-destructive">
            {households.error.message}
          </p>
        ) : null}
        {households.data && !selected ? (
          <p role="alert" className="text-base text-destructive">
            We could not find your household. Please sign out and sign in again.
          </p>
        ) : null}

        {selected && today ? <HouseholdDetails household={selected} today={today} /> : null}
      </div>
    </PageShell>
  );
}

function HouseholdDetails({ household, today }: { household: Household; today: string }) {
  const month = useQuery(householdMonthQuery(household.id, today));

  return (
    <>
      <section className="rounded-3xl border border-border bg-card p-5">
        <h2 className="font-display text-2xl font-semibold text-foreground">{household.name}</h2>
        <p className="mt-1 text-lg text-muted-foreground">
          {formatLitres(household.litres_per_day)} per day ·{" "}
          {formatRupees(household.rate_per_litre)} per litre
        </p>
      </section>

      {month.error ? (
        <p role="alert" className="text-base text-destructive">
          {month.error.message}
        </p>
      ) : null}
      {month.isPending ? <p className="text-base text-muted-foreground">Loading…</p> : null}

      {month.data ? (
        <>
          <BillCard
            deliveredDays={month.data.deliveredDays}
            litres={month.data.litres}
            amount={month.data.amount}
            pausedDays={month.data.pausedDays}
          />
          <PauseSection household={household} today={today} pauses={month.data.pauses} />
          <DeliveryList
            days={buildDeliveryDays(
              month.data.deliveries,
              month.data.pauses,
              monthStart(today),
              today,
            )}
          />
        </>
      ) : null}
    </>
  );
}
