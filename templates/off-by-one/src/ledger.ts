export type Invoice = {
  id: string;
  title: string;
  date: string;
  cents: number;
  detail: string;
  matched?: boolean;
};
export type Ledger = {
  deposit: { payer: string; date: string; reference: string; cents: number };
  invoices: Invoice[];
  suggested: string[];
};

export const ledger: Ledger = {
  deposit: {
    payer: "Finch & Field",
    date: "18 Jun 2026",
    reference: "FF–0618",
    cents: 124000,
  },
  suggested: ["1042", "1045"],
  invoices: [
    {
      id: "1042",
      title: "Brand strategy",
      date: "02 Jun",
      cents: 80000,
      detail: "Workshop and positioning brief for the winter collection.",
    },
    {
      id: "1045",
      title: "Print production",
      date: "06 Jun",
      cents: 43999,
      detail:
        "Short run of folded product cards, including a printer’s credit.",
    },
    {
      id: "1048",
      title: "Packaging design",
      date: "09 Jun",
      cents: 44000,
      detail:
        "Final artwork for two box sizes. The remittance lists packaging and brand strategy.",
    },
    {
      id: "1051",
      title: "Art direction",
      date: "12 Jun",
      cents: 65000,
      detail: "Half-day studio shoot for the winter lookbook.",
    },
    {
      id: "1053",
      title: "Image retouching",
      date: "15 Jun",
      cents: 18500,
      detail: "Colour correction on five product photographs.",
    },
  ],
};
