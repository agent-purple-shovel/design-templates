import type { Place } from "./map";
export type Chapter = {
  place: Place;
  title: string;
  voice: string;
  quote: string;
  report: string;
};
export const chapters: Chapter[] = [
  {
    place: "scale",
    title: "The weighbridge",
    voice: "Edie Shaw, weigh clerk",
    quote:
      "I knew the weight of every lorry on Bell Street. I could tell you if the driver had brought his dog.",
    report:
      "For thirty years, Edie wrote the difference between a full lorry and an empty one in a blue ledger. When the yard closed in 1978, the last entry was twelve tonnes of pears. The iron plate still gives a little under the wheels of a pram.",
  },
  {
    place: "signal",
    title: "The old signal box",
    voice: "Leon Vale, night signalman",
    quote:
      "I used to pull the red lever at six and shut the whole street. Now my granddaughter turns the key at six and lets everyone in.",
    report:
      "The line cut the walk to school in two. When a train sat across the crossing, children had to go the long way home, a mile round the canal. The signal box now holds the garden keys and a shelf of seeds in old pay envelopes.",
  },
  {
    place: "arches",
    title: "The market arches",
    voice: "Noor Ellis, fruit grower",
    quote:
      "We put a trestle out for the spare plums. By the third Saturday people were bringing chairs.",
    report:
      "The first beds went in on the old sidings in 1996. A Saturday market followed under the brick vaults. The price of a pitch is still an hour of watering, and the first pears of the season go to Edie.",
  },
];
