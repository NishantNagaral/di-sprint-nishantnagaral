export const PRICE_PER_LITRE = 56;
export const TIME_ZONE = "Asia/Kolkata";

const rupeeFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: TIME_ZONE,
});

/** 1736 -> "Rs 1,736" (Indian digit grouping). */
export function formatRupees(amount: number): string {
  return `Rs ${rupeeFormatter.format(amount)}`;
}

/** "2026-12-05" or a Date -> "5 Dec", always in Asia/Kolkata. */
export function formatDay(value: string | Date): string {
  return dayFormatter.format(typeof value === "string" ? new Date(value) : value);
}

export function billFor(litres: number): number {
  return litres * PRICE_PER_LITRE;
}
