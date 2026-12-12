type Line = { id: string; cents: number; matched?: boolean };

export function reconcile(
  deposit: number,
  invoices: Line[],
  selected: string[],
) {
  const lines = invoices.filter((row) => selected.includes(row.id));
  const total = lines.reduce((sum, row) => sum + row.cents, 0);
  const difference = deposit - total;
  const ready =
    difference === 0 &&
    Number.isSafeInteger(deposit) &&
    deposit > 0 &&
    lines.length === selected.length &&
    new Set(lines.map((row) => row.id)).size === selected.length &&
    lines.every(
      (row) => !row.matched && Number.isSafeInteger(row.cents) && row.cents > 0,
    );
  return { lines, total, difference, ready };
}

const dollars = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
});
export const money = (cents: number) => dollars.format(cents / 100);
