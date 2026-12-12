export type Stock = {
  symbol: string;
  name: string;
  colour: string;
  path: string;
  price: number;
  change: number;
  shares: number;
  cost: number;
  seed: number;
};

// All amounts, including ledger balances, are integer cents.
export const stocks: Stock[] = [
  {
    symbol: "ASTR",
    name: "Aster Dynamics",
    colour: "#49edb5",
    path: "M13 1h6l-1 10 8-6 3 5-9 5 10 3-2 6-10-5 2 11h-7l1-10-8 7-4-6 10-5-10-3 2-6 10 5Z",
    price: 18462,
    change: 438,
    shares: 160,
    cost: 14280,
    seed: 18,
  },
  {
    symbol: "ORBT",
    name: "Orbit Systems",
    colour: "#a090ff",
    path: "M16 1a15 15 0 1 0 0 30 15 15 0 1 0 0-30 M8 21a10 5 -38 1 1 16-10 10 5 -38 1 1-16 10",
    price: 24618,
    change: -312,
    shares: 90,
    cost: 21150,
    seed: 34,
  },
  {
    symbol: "VLT",
    name: "Volta Energy",
    colour: "#fcb95b",
    path: "M19 1 3 19h11l-1 12 16-19H18Z",
    price: 9214,
    change: 168,
    shares: 210,
    cost: 8154,
    seed: 7,
  },
  {
    symbol: "LYRA",
    name: "Lyra Health",
    colour: "#65b7ff",
    path: "M11 2h10v9h9v10h-9v9H11v-9H2V11h9Z",
    price: 12875,
    change: 102,
    shares: 125,
    cost: 13625,
    seed: 54,
  },
  {
    symbol: "KITE",
    name: "Kite Logistics",
    colour: "#ff8f82",
    path: "M2 16 16 2l14 14H19L16 30Z",
    price: 6392,
    change: -144,
    shares: 200,
    cost: 5120,
    seed: 79,
  },
  {
    symbol: "PLMR",
    name: "Palmer Group",
    colour: "#e5e9ed",
    path: "M2 11 10 3h20l-8 8ZM2 21l8-8h17l-8 8ZM2 31l8-8h9l-8 8Z",
    price: 15340,
    change: 315,
    shares: 64,
    cost: 11720,
    seed: 25,
  },
  {
    symbol: "NIMB",
    name: "Nimbus Cloud",
    colour: "#77dedf",
    path: "M2 24V7l9 9V7l10 9V7l9 9v9h-9l-10-8v8Z",
    price: 4827,
    change: -32,
    shares: 150,
    cost: 4916,
    seed: 11,
  },
];
export type Trade = { stock: Stock; units: number; price: number };
export const opening = stocks.map((stock) => ({
  stock,
  units: stock.shares,
  price: stock.cost,
}));
export const deposit = opening.reduce(
  (sum, t) => sum + t.units * t.price,
  1845000,
);
export function portfolio(trades: Trade[]) {
  const positions = stocks.map((stock) => ({ stock, units: 0, basis: 0 }));
  let cash = deposit;
  const history = [...opening, ...trades].map((trade) => {
    const { stock, units, price } = trade;
    const position = positions[stocks.indexOf(stock)];
    position.basis +=
      units > 0
        ? units * price
        : Math.round((position.basis * units) / position.units);
    position.units += units;
    cash -= units * price;
    return { ...trade, cash };
  });
  const invested = positions.reduce(
    (sum, p) => sum + p.units * p.stock.price,
    0,
  );
  const today = stocks.reduce((sum, s) => sum + s.shares * s.change, 0);
  return { positions, cash, history, invested, today, total: cash + invested };
}
export const money = (amount: number) =>
  (amount < 0 ? "−" : "") +
  "$" +
  (Math.abs(amount) / 100).toLocaleString("en-AU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const signed = (amount: number) =>
  (amount >= 0 ? "+" : "") + money(amount);
export const percent = (amount: number, base: number) =>
  (amount >= 0 ? "+" : "−") +
  ((Math.abs(amount) * 100) / base).toFixed(2) +
  "%";
export const tone = (amount: number) =>
  amount < 0 ? "vault-down" : "vault-up";
