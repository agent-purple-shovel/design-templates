export type Study = "Morning" | "Afternoon";
export type Room = {
  id: string;
  title: string;
  caption: string;
  story: string;
  key: { x: number; y: number; top: number };
  studies: { Morning: string; Afternoon?: string };
};
export const rooms: Room[] = [
  {
    id: "porch",
    title: "Entry porch",
    caption: "A low threshold to the valley.",
    story:
      "A blade of concrete runs past the glass doors. It gives a class of children enough cover to shake out wet coats before they come inside.",
    key: { x: 332, y: 301, top: 136 },
    studies: {
      Morning:
        "The first sun reaches under the canopy and picks out the brass door track.",
      Afternoon: "The deep overhang leaves the outer bench in shade.",
    },
  },
  {
    id: "stair",
    title: "Reading stair",
    caption: "Wide steps double as seats.",
    story:
      "The old path up the hill continues inside. Every third riser folds into a deep oak seat, so a reader can stop halfway up and look back over the valley.",
    key: { x: 567, y: 292, top: 32 },
    studies: {
      Morning:
        "Low light spills across the treads, warming the edges of the oak.",
      Afternoon:
        "Light from the high windows falls behind the reader and onto the page.",
    },
  },
  {
    id: "roof",
    title: "Sawtooth roof",
    caption: "Soft light from the south.",
    story:
      "Three tall windows face away from the midday sun. Each folds down into a timber-lined slope that carries reflected light towards the centre of the room.",
    key: { x: 825, y: 154, top: 36 },
    studies: {
      Morning:
        "A bright line on the underside of the first rafter traces the depth of the roof.",
    },
  },
  {
    id: "stacks",
    title: "Book stacks",
    caption: "Shelves tucked into the hill.",
    story:
      "The retaining wall holds back the hillside and forms the back of the book room. Low shelves leave a clear view to the trees from the top landing.",
    key: { x: 1057, y: 212, top: 48 },
    studies: {
      Morning: "The shelves catch narrow bands of light along their top edges.",
      Afternoon:
        "The last patch of sun moves off the spines and onto the aisle.",
    },
  },
];
