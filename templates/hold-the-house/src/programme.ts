// Each block runs left to right. A new block starts across an aisle.
// Radii place rows on the auditorium's concentric ellipses.
export type Row = {
  letter: string;
  section: string;
  rx: number;
  ry: number;
  blocks: number[];
  restricted: boolean;
  price: number;
};
const stalls = { section: "Stalls", restricted: false, price: 84 };
const circle = { section: "Dress circle", restricted: true, price: 48 };

export const rows: Row[] = [
  { ...stalls, letter: "A", rx: 139, ry: 82, blocks: [2, 6, 2] },
  { ...stalls, letter: "B", rx: 165, ry: 122, blocks: [3, 6, 3] },
  { ...stalls, letter: "C", rx: 192, ry: 162, blocks: [5, 8, 5] },
  { ...stalls, letter: "D", rx: 219, ry: 202, blocks: [5, 10, 5], price: 76 },
  { ...stalls, letter: "E", rx: 245, ry: 242, blocks: [6, 10, 6], price: 76 },
  { ...circle, letter: "F", rx: 290, ry: 322, blocks: [7, 12, 7] },
  {
    ...circle,
    letter: "G",
    rx: 319,
    ry: 362,
    blocks: [8, 12, 8],
    restricted: false,
    price: 62,
  },
];

export type Performance = {
  title: string;
  date: string;
  open: string[];
};

export const programme: Performance[] = [
  {
    title: "The Glass Orchard",
    date: "Fri 16 Oct · 7:30 pm",
    open: [
      "A1 A2 A4 A7 A8 A10",
      "B2 B4 B5 B8 B9 B11 B12",
      "C2 C3 C5 C6 C9 C10 C13 C14 C16 C17",
      "D1 D2 D4 D6 D7 D10 D11 D13 D14 D17 D18 D20",
      "E3 E4 E6 E8 E9 E12 E14 E15 E18 E19 E21",
      "F1 F3 F4 F6 F7 F9 F10 F13 F14 F17 F18 F21 F22 F24 F25",
      "G2 G3 G5 G7 G8 G10 G11 G14 G15 G18 G19 G21 G23 G24 G27",
    ].flatMap((line) => line.split(" ")),
  },
  {
    title: "The Glass Orchard",
    date: "Sat 17 Oct · 2:00 pm",
    open: ["C5", "C6"],
  },
  { title: "The Glass Orchard", date: "Sat 17 Oct · 7:30 pm", open: ["B2"] },
];
