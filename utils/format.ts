/** Formats money and dates consistently across FinSight AI. */
export function formatAmount(value: number) {
  return value.toLocaleString("en-NZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NZ", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    .format(new Date(value.slice(0, 10) + "T00:00:00Z"));
}
