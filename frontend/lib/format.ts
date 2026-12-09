const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const money = (cents: number) => usd.format(cents / 100);

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

/** Parses a decimal dollar string such as "12.5" into integer cents; null when invalid. */
export function parseCents(value: FormDataEntryValue | null): number | null {
  const match = /^\s*(\d+)(?:\.(\d{1,2}))?\s*$/.exec(String(value ?? ""));
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null;
}

export const centsToInput = (cents: number) => (cents / 100).toFixed(2);
