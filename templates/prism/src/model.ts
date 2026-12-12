export const dimensions = ["Month", "Channel", "Region", "Device"] as const;
export const measures = ["Revenue", "Orders", "Units", "Ad spend"] as const;
export type Dimension = (typeof dimensions)[number];
export type Measure = (typeof measures)[number];
export type Field = Dimension | Measure;
export type Slot = "X axis" | "Y axis" | "Colour";
export const fields: Field[] = [...dimensions, ...measures];
export const values = {
  Month: "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
  Channel: ["Organic", "Paid search", "Social", "Email", "Referral"],
  Region: ["NSW", "Victoria", "Queensland", "WA"],
  Device: ["Mobile", "Desktop", "Tablet"],
};
export const palette = ["#7146f5", "#218aff", "#0cc5aa", "#ffb22c", "#ff597d"];
export type View = {
  x: Dimension;
  y: Measure;
  colour: Dimension | "None";
  aggregate: "Sum" | "Average" | "Maximum";
  chart: "Area" | "Bar" | "Line";
  filters: Partial<Record<Dimension, string[]>>;
};
export const initial: View = {
  x: "Month",
  y: "Revenue",
  colour: "Channel",
  aggregate: "Sum",
  chart: "Area",
  filters: {},
};
export function isDimension(field: Field): field is Dimension {
  return dimensions.some((d) => d === field);
}
export function assign(view: View, slot: Slot, field: Field): View | string {
  if (slot === "Y axis") {
    if (isDimension(field))
      return (
        field +
        " is a dimension. Choose a measure such as Revenue for the Y axis."
      );
    return { ...view, y: field };
  }
  if (!isDimension(field))
    return field + " is a measure. Use it on the Y axis.";
  if (slot === "Colour" && field === "Month")
    return "Use Month on the X axis. Choose Channel, Region or Device for colour.";
  if (slot === "Colour" ? field === view.x : field === view.colour)
    return field + " can only appear once. Change the other field first.";
  return slot === "Colour" ? { ...view, colour: field } : { ...view, x: field };
}
// Monthly sales profiles in thousands of Australian dollars, split into
// fictional ledger entries for each region and device.
const profiles = [
  [21, 31, 26, 44, 35, 39, 56, 41, 46, 64, 54, 73],
  [14, 19, 25, 18, 13, 32, 24, 19, 33, 25, 31, 34],
  [11, 17, 9, 16, 21, 14, 18, 25, 17, 26, 17, 25],
  [8, 7, 13, 12, 7, 12, 16, 8, 10, 13, 9, 16],
  [4, 8, 6, 9, 7, 6, 10, 6, 9, 11, 12, 9],
];
export const records = values.Month.flatMap((Month, m) =>
  values.Channel.flatMap((Channel, c) =>
    values.Region.flatMap((Region, r) =>
      values.Device.map((Device, d) => {
        const variation = (m * 13 + c * 29 + r * 7 + d * 17) % 31;
        const Revenue = Math.round(
          profiles[c][m] *
            [360, 305, 205, 130][r] *
            [0.55, 0.36, 0.09][d] *
            (0.85 + variation / 100),
        );
        const Orders = Math.round(Revenue / (64 + variation * 2));
        return {
          Month,
          Channel,
          Region,
          Device,
          Revenue,
          Orders,
          Units: Math.ceil(Orders * (1.2 + variation / 30)),
          "Ad spend": Math.round(
            Revenue *
              [0.03, 0.27, 0.18, 0.06, 0.12][c] *
              (0.8 + variation / 75),
          ),
        };
      }),
    ),
  ),
);
export type Row = (typeof records)[number];
export function format(y: Measure, n: number, compact = false) {
  const money = y === "Revenue" || y === "Ad spend";
  return (
    (money ? "$" : "") +
    n.toLocaleString("en-AU", {
      maximumFractionDigits: compact ? 1 : 2,
      notation: compact ? "compact" : "standard",
    })
  );
}
export function explore(v: View) {
  const rows = records.filter((row) =>
    dimensions.every((key) => v.filters[key]?.includes(row[key]) ?? true),
  );
  function summarise(group: Row[]) {
    const nums = group.map((row) => row[v.y]);
    const sum = nums.reduce((a, b) => a + b, 0);
    return v.aggregate === "Sum"
      ? sum
      : v.aggregate === "Maximum"
        ? Math.max(0, ...nums)
        : sum / (group.length || 1);
  }
  const labels = values[v.x].filter((label) =>
    rows.some((row) => row[v.x] === label),
  );
  const key = v.colour;
  const series = (key === "None" ? ["All records"] : values[key])
    .map((name, i) => {
      const group =
        key === "None" ? rows : rows.filter((row) => row[key] === name);
      return {
        name,
        fill: palette[i],
        count: group.length,
        value: summarise(group),
        points: labels.map((label) =>
          summarise(group.filter((row) => row[v.x] === label)),
        ),
      };
    })
    .filter((s) => s.count);
  return { labels, series, rows, total: summarise(rows) };
}
export type Result = ReturnType<typeof explore>;
