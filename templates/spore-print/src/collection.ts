import type { studies } from "./geometry";
export const questions = [
  {
    key: "underside",
    label: "Underside",
    prompt: "What’s under the cap?",
    options: ["Gills", "Ridges", "Pores"],
  },
  {
    key: "colour",
    label: "Colour",
    prompt: "What colour is the cap?",
    options: ["Red", "Gold", "Blue", "Olive"],
  },
  {
    key: "stem",
    label: "Stem",
    prompt: "What marks the stem?",
    options: ["Ring", "Stripes", "Spots"],
  },
] as const;
export type Trait = (typeof questions)[number]["key"];
export type Values = {
  [Q in (typeof questions)[number] as Q["key"]]: Q["options"][number];
};
export type Specimen = {
  name: string;
  art: keyof typeof studies;
  traits: Partial<Values>;
};

export const collection: Specimen[] = [
  {
    name: "Emberveil",
    art: "parasol",
    traits: { underside: "Gills", colour: "Red", stem: "Ring" },
  },
  {
    name: "Honeyfold",
    art: "funnel",
    traits: { underside: "Ridges", colour: "Gold", stem: "Stripes" },
  },
  {
    name: "Duskbell",
    art: "bell",
    traits: { underside: "Gills", colour: "Blue", stem: "Stripes" },
  },
  {
    name: "Mossmantle",
    art: "cushion",
    traits: { underside: "Pores", colour: "Olive", stem: "Spots" },
  },
  {
    name: "Sunruffle",
    art: "ruffle",
    traits: { underside: "Ridges", colour: "Gold", stem: "Spots" },
  },
  {
    name: "Cinderbun",
    art: "bun",
    traits: { underside: "Pores", colour: "Red", stem: "Stripes" },
  },
];
