export const categories = [
  "All",
  "Starters",
  "Mains",
  "Sides",
  "Desserts",
  "Drinks",
];
export const dishes = [
  ["Burrata", 1850, 1, "#fae6ce"],
  ["Margherita", 2400, 2, "#ffe6d9"],
  ["Rigatoni alla vodka", 2750, 2, "#ffefbc"],
  ["Limonata", 650, 5, "#e3edcf"],
  ["Focaccia", 950, 1, "#ffefbc"],
  ["Caesar salad", 1600, 3, "#e3edcf"],
  ["Tiramisu", 1450, 4, "#fae6ce"],
  ["Negroni", 1900, 5, "#ffe6d9"],
  ["Olives", 850, 1, "#e3edcf"],
  ["Pepperoni", 2600, 2, "#fae6ce"],
  ["Rosemary fries", 1150, 3, "#ffe6d9"],
  ["Affogato", 1200, 4, "#ffefbc"],
] as const;

export type Line = { dish: number; qty: number; note: string };
export type Table = {
  guests: number;
  sent: Line[];
  draft: Line[];
  shares: number[];
  paid: number;
};
export type Docket = { table: number; lines: Line[] };
export const capacity = [2, 4, 6, 2, 4, 4, 2, 6];
export const money = (cents: number) => "$" + (cents / 100).toFixed(2);
export const cost = (item: Line) => dishes[item.dish][1] * item.qty;
export const total = (lines: Line[]) =>
  lines.reduce((sum, item) => sum + cost(item), 0);
export function remaining({ sent, draft, shares, paid }: Table) {
  return (
    total(sent) +
    total(draft) -
    shares.slice(0, paid).reduce((sum, value) => sum + value, 0)
  );
}
export function split(cents: number, count: number) {
  return Array.from(
    { length: count },
    (_, i) => Math.floor(cents / count) + (i < cents % count ? 1 : 0),
  );
}
export function line(dish: number, qty = 1, note = ""): Line {
  return { dish, qty, note };
}
export function seat(guests = 0, sent: Line[] = [], draft: Line[] = []): Table {
  return { guests, sent, draft, shares: [], paid: 0 };
}
export const initial = [
  seat(2, [line(1), line(5), line(3, 2)]),
  seat(),
  seat(5, [line(0, 2), line(4), line(8), line(7, 3)]),
  seat(2, [line(11, 2)]),
  seat(),
  seat(
    4,
    [line(4), line(0), line(7, 2)],
    [line(1, 2), line(2, 1, "No chilli")],
  ),
  seat(),
  seat(6, [line(3, 4), line(9, 2), line(10, 2)]),
];
