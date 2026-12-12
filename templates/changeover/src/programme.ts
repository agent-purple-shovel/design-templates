export const venues = [
  { id: "quarry", name: "Quarry", mark: "cuts" },
  { id: "baths", name: "Baths", mark: "waves" },
  { id: "kiln", name: "Kiln", mark: "rings" },
] as const;
export type Venue = (typeof venues)[number]["id"];
// Minutes on foot, from row to column.
export const walks: Record<Venue, Record<Venue, number>> = {
  quarry: { quarry: 0, baths: 12, kiln: 8 },
  baths: { quarry: 12, baths: 0, kiln: 6 },
  kiln: { quarry: 8, baths: 6, kiln: 0 },
};
export type SetTime = {
  id: string;
  name: string;
  stage: Venue;
  start: string;
  end: string;
};
export const acts: SetTime[] = [
  { id: "f", name: "Foil Union", stage: "baths", start: "18:00", end: "18:45" },
  { id: "r", name: "Rift Club", stage: "quarry", start: "18:10", end: "19:00" },
  { id: "d", name: "Dusk Tape", stage: "kiln", start: "18:20", end: "19:10" },
  { id: "m", name: "Mira Volt", stage: "baths", start: "18:55", end: "19:45" },
  {
    id: "s",
    name: "Static Bloom",
    stage: "quarry",
    start: "19:10",
    end: "20:10",
  },
  { id: "k", name: "Kero Sun", stage: "kiln", start: "19:20", end: "20:05" },
  { id: "v", name: "Vex Relay", stage: "baths", start: "20:15", end: "21:05" },
  { id: "n", name: "Null Choir", stage: "kiln", start: "20:15", end: "21:00" },
  { id: "a", name: "Astra 9", stage: "quarry", start: "20:20", end: "21:00" },
  {
    id: "h",
    name: "Hot Signal",
    stage: "quarry",
    start: "21:10",
    end: "22:00",
  },
  { id: "p", name: "Pale Axis", stage: "kiln", start: "21:15", end: "22:00" },
  { id: "e", name: "Echo Tax", stage: "baths", start: "21:20", end: "22:00" },
];
export const openingPicks = ["f", "p"];
