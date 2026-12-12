export const width = 640;
export const height = 440;
export const floors = ["Natural oak", "Smoked oak", "Terracotta"];
const linen = ["Linen", "Terracotta", "Olive", "Charcoal"];
const timber = ["Walnut", "Oak", "Charcoal"];
export const colours: Record<string, string> = {
  Linen: "#eee1ca",
  Terracotta: "#c66842",
  Olive: "#878957",
  Charcoal: "#464843",
  Walnut: "#995f39",
  Oak: "#d4a16a",
  Sand: "#d7bc98",
  Clay: "#b97451",
  Chalk: "#faf2dd",
};
export const items = [
  { name: "Alba sofa", category: "Seating", w: 260, h: 102, finishes: linen },
  {
    name: "Cove armchair",
    category: "Seating",
    w: 98,
    h: 98,
    finishes: ["Terracotta", "Linen", "Olive", "Charcoal"],
  },
  {
    name: "Forma coffee table",
    category: "Tables",
    w: 108,
    h: 108,
    finishes: timber,
  },
  {
    name: "Moss ottoman",
    category: "Seating",
    w: 72,
    h: 72,
    finishes: ["Olive", "Terracotta", "Linen"],
  },
  {
    name: "Fiddle leaf fig",
    category: "Décor",
    w: 92,
    h: 92,
    finishes: ["Clay", "Chalk", "Charcoal"],
  },
  {
    name: "Arco floor lamp",
    category: "Décor",
    w: 50,
    h: 50,
    finishes: ["Chalk", "Sand", "Olive"],
  },
  { name: "Reed console", category: "Tables", w: 218, h: 46, finishes: timber },
  {
    name: "Atlas rug",
    category: "Décor",
    w: 390,
    h: 270,
    finishes: ["Sand", "Clay", "Olive"],
  },
  {
    name: "Lido side table",
    category: "Tables",
    w: 54,
    h: 54,
    finishes: ["Oak", "Walnut", "Charcoal"],
  },
];
export type Piece = {
  id: number;
  kind: number;
  x: number;
  y: number;
  angle: number;
  finish: string;
};
export function makePiece(
  id: number,
  kind: number,
  x: number,
  y: number,
  angle = 0,
): Piece {
  return { id, kind, x, y, angle, finish: items[kind].finishes[0] };
}
export const opening = {
  floor: 0,
  pieces: [
    makePiece(1, 7, 310, 222),
    makePiece(2, 0, 300, 86),
    makePiece(3, 2, 298, 236),
    makePiece(4, 3, 145, 232),
    makePiece(5, 6, 320, 404),
    makePiece(6, 4, 568, 68),
    makePiece(7, 5, 106, 74),
    makePiece(8, 8, 478, 78),
    makePiece(9, 4, 579, 363, 15),
    makePiece(10, 1, 471, 235, 30),
  ],
};
export type Plan = typeof opening;
export function fits(piece: Piece) {
  const { w, h } = items[piece.kind];
  const a = (piece.angle * Math.PI) / 180;
  const c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a));
  return (
    Math.min(piece.x, width - piece.x) * 2 + 0.0001 >= w * c + h * s &&
    Math.min(piece.y, height - piece.y) * 2 + 0.0001 >= h * c + w * s
  );
}
export function place(id: number, kind: number, pieces: Piece[]) {
  const { w, h } = items[kind];
  for (let y = height - Math.ceil(h / 2) - 10; y >= h / 2; y -= 15) {
    for (let x = width - Math.ceil(w / 2) - 10; x >= w / 2; x -= 15) {
      if (
        pieces.every(
          (p) =>
            (p.kind === 7 && kind !== 7) ||
            Math.abs(x - p.x) >= (items[p.kind].w + w) / 2 + 3 ||
            Math.abs(y - p.y) >= (items[p.kind].h + h) / 2 + 3,
        )
      )
        return makePiece(id, kind, x, y);
    }
  }
  // Layer larger pieces when there is no clear patch of floor.
  for (let y = 220; y >= h / 2; y -= 30) {
    for (let x = 320; x <= width - w / 2; x += 30) {
      if (pieces.every((p) => Math.hypot(p.x - x, p.y - y) > 20))
        return makePiece(id, kind, x, y);
    }
  }
  return makePiece(id, kind, 320, 220);
}
