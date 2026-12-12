export const months = [
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
];
export const start = 6;
export const scenarios = ["Base case", "Expansion", "Slow sales"];
export const defaults = [
  { retainers: 76000, pipeline: 80, payroll: 82000 },
  { retainers: 88000, pipeline: 95, payroll: 96000 },
  { retainers: 69000, pipeline: 55, payroll: 82000 },
];
export type Plan = (typeof defaults)[number] & { adjustments: number[] };
export function initialPlan(index: number): Plan {
  return { ...defaults[index], adjustments: Array(6).fill(0) };
}
export function forecast(plan: Plan) {
  let balance = 121500;
  return months.map((month, i) => {
    const j = i - start;
    const actual = j < 0;
    const opening = balance;
    const retainers = actual
      ? [58000, 60000, 62000, 65000, 72000, 72000][i]
      : plan.retainers;
    const projects = actual
      ? [44400, 86500, 23750, 99500, 59500, 89000][i]
      : Math.round(
          ([82500, 37500, 108750, 65000, 46250, 100000][j] * plan.pipeline) /
            100,
        );
    const payroll = actual
      ? [69500, 69500, 72500, 74000, 75000, 75000][i]
      : plan.payroll;
    const costs = [
      18900, 21100, 27850, 21000, 24500, 17050, 20000, 41000, 19000, 19500,
      47000, 22500,
    ][i];
    const adjustment = actual ? 0 : plan.adjustments[j];
    const receipts = retainers + projects + Math.max(0, adjustment);
    const expenses = payroll + costs + Math.max(0, -adjustment);
    const net = receipts - expenses;
    balance = opening + net;
    return {
      month,
      opening,
      retainers,
      projects,
      payroll,
      costs,
      adjustment,
      receipts,
      expenses,
      net,
      balance,
    };
  });
}
export type Row = ReturnType<typeof forecast>[number];
const dollars = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  maximumFractionDigits: 0,
});
export const money = (n: number) => dollars.format(n);
export const signed = (n: number) => (n > 0 ? "+" : "") + money(n);
export const limit = 250000;
export function withTarget(plan: Plan, index: number, target: number): Plan {
  const row = forecast(plan)[index];
  if (!row || index < start) return plan;
  const change = target - row.balance + row.adjustment;
  if (!Number.isSafeInteger(change) || Math.abs(change) > limit) return plan;
  return {
    ...plan,
    adjustments: plan.adjustments.map((value, j) =>
      j === index - start ? change : value,
    ),
  };
}
