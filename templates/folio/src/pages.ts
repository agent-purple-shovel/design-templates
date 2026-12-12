export type Version = { body: string; by: string; when: string };
export type Thread = {
  quote: string;
  messages: string[];
  resolved?: boolean;
  author?: string;
};
export type Page = {
  title: string;
  folder: string;
  history: Version[];
  threads: Thread[];
};

export const author = "Mara Ellis";
function page(
  folder: string,
  title: string,
  body: string,
  by = author,
  when = "12 May",
  threads: Thread[] = [],
  earlier?: string,
): Page {
  return {
    title,
    folder,
    threads,
    history: [
      { body, by, when },
      ...(earlier ? [{ body: earlier, by: "Theo Park", when: "13 May" }] : []),
    ],
  };
}

const intro =
  "There’s a short window at low tide when the whole reef is visible from the track. We walked the stretch between the lighthouse and the southern inlet, following the route in [[Survey map]].";
const reef =
  "The first thing to look for is the high-water line. A loose braid of kelp, shells and driftwood marks the reach of the last tide. Above it, the sand is dry enough to hold a footprint.";
const notes = `${intro}

## Reading the shoreline
${reef}

A few metres further on, the sandstone gives way to dark basalt. We counted six pools along this seam and logged them in [[Rock pool survey]].

## On the next visit
Return before first light with the hand lens. Check the [[Tide calendar]] before choosing a morning and leave an hour to sketch the eastern shelf.`;

export const initial: Page[] = [
  page(
    "Fieldwork",
    "Coastal field notes",
    notes,
    "Theo Park",
    "Today, 9:42 am",
    [
      {
        quote: "a short window at low tide",
        author: "Iris Chen",
        messages: [
          "About 40 minutes on Tuesday. Could we record that alongside the tide height?",
        ],
      },
      {
        quote: "the high-water line",
        author: "Theo Park",
        messages: [
          "The line was almost a metre higher after the southerly. I’ve marked both positions on the map.",
        ],
      },
    ],
    intro + "\n\n## Reading the shoreline\n" + reef,
  ),
  page(
    "Fieldwork",
    "Survey map",
    `Start at the lighthouse gate. The upper track follows the fence for 300 metres before dropping through the tea-trees. Our first stop is the split boulder described in [[Coastal field notes]].

## Western markers
Use the two iron rings above the boat ramp as a fixed point for the high-water photographs. Keep the headland in the top left of each frame.

## Southern inlet
The track ends at a bench above the creek. Look back towards the light for the clearest view of the basalt seam.`,
    "Theo Park",
    "Yesterday",
  ),
  page(
    "Fieldwork",
    "Rock pool survey",
    `We number the pools from north to south, starting where the track meets the basalt. See [[Survey map]] for the approach.

## Pools one to three
Small and exposed. Limpets cling to the western edges in bands, leaving the centre almost bare.

## Pools four to six
Shaded until midday. Iris spotted two small sea hares under a flap of sea lettuce in pool five. Compare the next count with [[Coastal field notes]].`,
    "Iris Chen",
    "15 May",
  ),
  page(
    "Fieldwork",
    "Tide calendar",
    `The next two morning lows coincide with sunrise. For the route and return points, see [[Survey map]].

## Monday 18 May
Low at 6:54 am. Meet at the lighthouse gate at six to collect the cameras.

## Tuesday 19 May
Low at 7:31 am. Allow an extra half hour for the [[Rock pool survey]].`,
  ),
  page(
    "Studio",
    "Research journal",
    `The first proof arrived this morning. We pinned it beside the window and watched the ink change as the light moved across the room.

## Paper trials
The uncoated stock softens the shadows beautifully but loses a few of the fine lines in the kelp drawings. Test a slightly heavier nib for the second proof. Add both sheets to [[Print archive]].`,
    "Mara Ellis",
    "Yesterday",
  ),
  page(
    "Studio",
    "Weekly meeting",
    `Iris will bring the contact sheets from the inlet. Theo is redrawing the scale on the [[Survey map]].

## Before Thursday
Choose a cover for the field booklet and mark up the captions together. Bring the paper samples from the [[Research journal]].`,
  ),
  page(
    "Studio",
    "Print archive",
    `Store the shoreline prints flat in the lower drawer, with tissue between each pair. The date on the reverse matches the entry in the [[Research journal]].

## Edition one
Twelve copies on cotton rag, hand stitched with grey thread. Two held back for the local library.`,
  ),
  page(
    "Library",
    "Reading list",
    `A short shelf of books for quiet afternoons in the studio.

## The Interrupted Coast
A cartographer’s account of redrawing the same bay each winter for thirty years. Look again at the transparent overlays in chapter four.

## A Pocket of Salt
Small essays on collecting, naming and returning things to the shore. The endpapers inspired the first spread in our [[Print archive]].`,
    "Iris Chen",
  ),
  page(
    "Library",
    "Glossary",
    `Terms we use in the [[Rock pool survey]] and photograph captions.

## Wrack
A band of material washed ashore, often made up of broken seaweed and fragments of seagrass.

## Holdfast
The root-like structure that anchors seaweed to rock. Sketch its shape before drawing the blades.`,
  ),
];

export const parts = (body: string) => body.split(/(\[\[[^\]\n]+\]\])/g);
export const plain = (body: string) =>
  body.replace(/^## /gm, "").replace(/\[\[([^\]\n]+)\]\]/g, "$1");
export const target = (token: string) =>
  initial.findIndex((p) => "[[" + p.title + "]]" === token);
export function backlinks(pages: Page[], index: number) {
  return pages.filter(
    (p, i) =>
      i !== index && parts(p.history[0].body).some((t) => target(t) === index),
  );
}
