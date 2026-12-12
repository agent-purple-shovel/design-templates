export const stages = ["Lead", "Qualified", "Proposal", "Negotiation", "Won"];
export const owners = ["Mia Chen", "Noah Ellis", "Ava Silva", "Leo James"];
export type Deal = {
  id: number;
  company: string;
  project: string;
  value: number;
  owner: number;
  stage: number;
  date: string;
  contact: string;
  note: string;
};
const rows: [string, string, number, number, number, string, string, string][] =
  [
    [
      "Orbitly",
      "Team licence",
      18400,
      0,
      0,
      "2026-08-10",
      "Pip Taylor",
      "Confirm seat count with the Sydney team before quoting.",
    ],
    [
      "Paperkite",
      "Studio rollout",
      9600,
      1,
      0,
      "2026-08-14",
      "Matt Wren",
      "Send examples from other independent design studios.",
    ],
    [
      "Canopy",
      "Annual subscription",
      24000,
      2,
      0,
      "2026-08-18",
      "Jen Young",
      "Book a discovery call with the three regional leads.",
    ],
    [
      "Kelvin",
      "Starter package",
      7500,
      3,
      0,
      "2026-08-25",
      "Ruby Green",
      "Clarify onboarding dates for the Hobart office.",
    ],
    [
      "Forma Works",
      "Enterprise plan",
      42000,
      2,
      1,
      "2026-08-12",
      "Theo Shaw",
      "Prepare a tailored demo for operations and procurement.",
    ],
    [
      "Wavelength",
      "Platform migration",
      28500,
      0,
      1,
      "2026-08-15",
      "Ali Flynn",
      "Map the current reporting workflow before the workshop.",
    ],
    [
      "Brightside",
      "Team expansion",
      15200,
      3,
      1,
      "2026-08-21",
      "Reg White",
      "Price another 40 seats for the support team.",
    ],
    [
      "Morrow",
      "Multi-site rollout",
      56000,
      1,
      2,
      "2026-08-08",
      "Hana Bell",
      "Follow up on the delivery schedule for six sites.",
    ],
    [
      "Cubiq",
      "Pro subscription",
      16500,
      3,
      2,
      "2026-08-16",
      "Ben Willis",
      "Share the updated proposal with quarterly invoicing.",
    ],
    [
      "Fern & Co",
      "Partner programme",
      22000,
      0,
      2,
      "2026-08-24",
      "May Jordan",
      "Review the draft joint launch plan on Friday.",
    ],
    [
      "Flume Labs",
      "Data integration",
      31200,
      2,
      2,
      "2026-08-28",
      "Tess Ng",
      "Walk through implementation costs with engineering.",
    ],
    [
      "Layerform",
      "Global licence",
      84000,
      0,
      3,
      "2026-08-11",
      "Oli Rogers",
      "Awaiting final approval for the two-year term.",
    ],
    [
      "Sunroom",
      "Annual renewal",
      32000,
      2,
      3,
      "2026-08-17",
      "Lou Cook",
      "Confirm renewal terms with the commercial lead.",
    ],
    [
      "Northpass",
      "Service agreement",
      26500,
      1,
      3,
      "2026-08-23",
      "Kim Singh",
      "Legal is reviewing the revised service levels.",
    ],
    [
      "Prismatik",
      "Business plan",
      36500,
      3,
      4,
      "2026-08-04",
      "Jo French",
      "Agreement signed. Introduce the implementation team.",
    ],
    [
      "Goodwell",
      "Workspace upgrade",
      19800,
      1,
      4,
      "2026-08-06",
      "Elle King",
      "Schedule training for the new administrators.",
    ],
    [
      "Anchor Bay",
      "Team licence",
      12500,
      2,
      4,
      "2026-08-07",
      "Jack Peel",
      "Welcome pack sent. Check in after their first week.",
    ],
  ];
export const initial: Deal[] = rows.map(
  ([company, project, value, owner, stage, date, contact, note], id) => ({
    company,
    project,
    value,
    owner,
    stage,
    date,
    contact,
    note,
    id,
  }),
);
export const money = (value: number) => "$" + value.toLocaleString("en-AU");
export const total = (deals: Deal[]) =>
  money(deals.reduce((sum, d) => sum + d.value, 0));
export const day = (date: string) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    ...(date.startsWith("2026-") ? {} : { year: "numeric" }),
  });
