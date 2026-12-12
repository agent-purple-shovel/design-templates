import type { Row } from "./programme";

export function layout(rows: Row[]) {
  return rows.flatMap((row) => {
    let number = 0;
    const total = row.blocks.reduce((a, b) => a + b, 0);
    const spacing = 156 / (total + row.blocks.length - 1);
    return row.blocks.flatMap((count, block) =>
      Array.from({ length: count }, () => {
        const angle = -78 + (number + block + 0.5) * spacing;
        number++;
        return {
          row,
          block,
          number,
          id: row.letter + number,
          angle,
          offset: Math.abs(number - (total + 1) / 2),
        };
      }),
    );
  });
}
export type Seat = ReturnType<typeof layout>[number];

function option(a: Seat, b: Seat, split: boolean) {
  return {
    seats: [a, b],
    label: a.id + " & " + b.id,
    split,
    price: a.row.price + b.row.price,
    restricted: a.row.restricted || b.row.restricted,
  };
}
export type Pair = ReturnType<typeof option>;

export function offers(plan: Seat[], open: string[]) {
  const available = plan.filter((s) => open.includes(s.id));
  const pairs: Pair[] = [];
  for (const [i, a] of available.entries()) {
    const b = available[i + 1];
    if (
      b &&
      a.row === b.row &&
      a.block === b.block &&
      b.number === a.number + 1
    )
      pairs.push(option(a, b, false));
  }
  if (!pairs.length && available.length >= 2) {
    return available.flatMap((a, i) =>
      available.slice(i + 1).map((b) => option(a, b, true)),
    );
  }
  // Central pairs first, with cheaper ties first.
  const distance = (p: Pair) => p.seats[0].offset + p.seats[1].offset;
  return pairs.sort((a, b) => distance(a) - distance(b) || a.price - b.price);
}

export const section = (pair: Pair) =>
  [...new Set(pair.seats.map((s) => s.row.section))].join(" / ");

// Keep a contrasting view alongside the best central pair and any custom selection.
export function highlights(list: Pair[], choice: number) {
  const pair = list[choice];
  return pair
    ? [
        list[0],
        list.find(
          (p) =>
            section(p) !== section(list[0]) &&
            p.restricted !== list[0].restricted,
        ) ??
          list.find((p) => p.restricted !== list[0].restricted) ??
          list[1],
        pair,
      ].filter((p, i, all) => p && all.indexOf(p) === i)
    : [];
}
