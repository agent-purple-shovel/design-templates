export const poster = {
  name: "Night Heron",
  size: "18 × 24 in",
  band: "Low Water",
  date: "Friday 13",
  venue: "The Flood Hall",
  details: "Doors 8 PM · $15",
};

export type Paper = {
  name: string;
  colour: string;
  gsm: number;
  sheets: number;
  cents: number;
};
export const papers: Paper[] = [
  { name: "Butter", colour: "#ffe58a", gsm: 180, sheets: 500, cents: 60 },
  { name: "Bone", colour: "#fffaf0", gsm: 200, sheets: 150, cents: 75 },
  { name: "Blush", colour: "#ffc2bd", gsm: 180, sheets: 75, cents: 80 },
  { name: "Mist", colour: "#bad8eb", gsm: 160, sheets: 250, cents: 50 },
  { name: "Sage", colour: "#bbcead", gsm: 200, sheets: 0, cents: 95 },
];
export const inks = [
  { name: "Vermilion", colour: "#fa3928" },
  { name: "Cobalt", colour: "#194bef" },
  { name: "Pine", colour: "#008367" },
  { name: "Violet", colour: "#8135ca" },
  { name: "Carbon", colour: "#282726" },
];
export const sizes = [25, 50, 100, 250];
export type Ink = (typeof inks)[number];
export type Run = { paper: Paper; plates: [Ink, Ink]; quantity: number };
export const initial: Run = {
  paper: papers[0],
  plates: [inks[0], inks[1]],
  quantity: sizes[1],
};

export function setInk(
  plates: Run["plates"],
  index: number,
  ink: Ink,
): Run["plates"] {
  if (plates[1 - index] === ink) return [plates[1], plates[0]];
  return index === 0 ? [ink, plates[1]] : [plates[0], ink];
}

export function remaining(paper: Paper, queue: Run[]) {
  return (
    paper.sheets -
    queue.reduce(
      (sum, run) => sum + (run.paper === paper ? run.quantity : 0),
      0,
    )
  );
}

const rates = { screen: 1500, impression: 55 };
export function quote({ paper, plates, quantity }: Run) {
  const setup = rates.screen * plates.length;
  const stock = paper.cents * quantity;
  const printing = rates.impression * plates.length * quantity;
  return { setup, stock, printing, total: setup + stock + printing };
}
export const money = (cents: number) => "$" + (cents / 100).toFixed(2);
