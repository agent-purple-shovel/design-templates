export const projects = [
  {
    name: "Rush Hour",
    type: "Festival identity",
    year: "2026",
    client: "Rush Hour Athletics",
    ink: "#ff4522",
    title: "A race with no finish line.",
    brief:
      "Rush Hour turns a disused speedway into a night of live music. The organisers wanted a mark that could carry across the track and still fit on a wristband.",
    process:
      "We drew a horse at full stretch and pulled the ink backwards through its silhouette. Each application takes a different slice of the same gallop. On the tickets, the streaks become the tear line.",
    formats: "Street posters, tickets, stage graphics",
    detail: "The trailing edge",
  },
  {
    name: "Echo Field",
    type: "Record sleeves",
    year: "2026",
    client: "Fieldwork Audio",
    ink: "#2845ff",
    title: "Drawing the space between notes.",
    brief:
      "Fieldwork recorded six sets in an empty swimming pool. The label asked for a sleeve system that would hold the sound of the room across the whole series.",
    process:
      "One continuous curve traces the long decay of a handclap. We shifted the phase for each pressing, keeping the blue stock and white ink fixed. Line the sleeves up and the waves cross from one to the next.",
    formats: "LP jackets, centre labels, launch posters",
    detail: "The echo pattern",
  },
  {
    name: "Bad Luck",
    type: "Brand identity",
    year: "2025",
    client: "Bad Luck Social Club",
    ink: "#ff91c4",
    title: "A regular with nine lives.",
    brief:
      "A late-night listening bar needed a face for its shopfront. The brief came with a sketch of the alley cat that sleeps on the kitchen steps.",
    process:
      "We cut the cat out of black paper, then carved the smile back in. A single pink spot colour ties the window prints to the paper coasters, where the grin sits just outside the rim of a glass.",
    formats: "Window vinyl, coasters, gig posters",
    detail: "Paper-cut mascot",
  },
  {
    name: "In Bloom",
    type: "Exhibition campaign",
    year: "2025",
    client: "Botanic Rooms",
    ink: "#b39aff",
    title: "A garden after dark.",
    brief:
      "For its winter programme, Botanic Rooms opened the glasshouse at dusk. The campaign had to bring a little of that strange night light into the city.",
    process:
      "We built each flower from a single scalloped petal and printed the centres in acid green. Cropping the blooms at the edge of the sheet lets the garden grow wherever the posters meet.",
    formats: "Exhibition posters, programmes, wayfinding",
    detail: "Petal construction",
  },
  {
    name: "Orbit",
    type: "Art direction",
    year: "2024",
    client: "Orbit Editions",
    ink: "#e0fc20",
    title: "Type in a gravity well.",
    brief:
      "Orbit publishes short essays on experimental architecture. The editors wanted a visual device that could stretch from a narrow book spine to a whole wall.",
    process:
      "A stack of black ellipses tilts through a quarter turn. The spaces between them form a second shape in the paper itself. Each new edition picks up the rotation where the last one left off.",
    formats: "Book covers, foldouts, release posters",
    detail: "Negative space",
  },
];
export function wrap(index: number) {
  return ((index % projects.length) + projects.length) % projects.length;
}
export function numberOf(index: number) {
  return String(index + 1).padStart(2, "0");
}
