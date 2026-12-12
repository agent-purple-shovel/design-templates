export const examples = [
  {
    name: "Prism Loop",
    source: `// Prism Loop
// A ribbon of light

paper    #0a0b0e

// Colour sequence
ink      #ff5722
ink      #ffcf91
ink      #ff397f
ink      #a161ff
ink      #58dfff

// Curve geometry
orbit    1 3
radius   244
wave     76
tube     178
twist    1
tilt     -88

// Render
copies   360
stroke   2.1
spin     360
draw     rings`,
  },
  {
    name: "Solar Flare",
    source: `// Solar Flare
// Folded filaments

paper    #130c0b
ink      #ff461c
ink      #ffba35
ink      #fff2bb

orbit    1 8
radius   246
wave     44
tube     198
twist    5
tilt     12

copies   160
stroke   1.7
spin     -360
draw     frames`,
  },
  {
    name: "Tidal Echo",
    source: `// Tidal Echo
// A five-fold rosette

paper    #061017
ink      #36d3ee
ink      #bbffcb
ink      #2795ff

orbit    1 5
radius   216
wave     112
tube     156
twist    5
tilt     -90

copies   280
stroke   1.4
spin     360
draw     rays`,
  },
];

const controls = {
  radius: [0, 400, 260, "Distance from centre"],
  wave: [0, 200, 80, "Radial ripple size"],
  tube: [1, 300, 120, "Shape half-width"],
  twist: [-12, 12, 3, "Extra half-turns along the path"],
  tilt: [-360, 360, 0, "Starting angle in degrees"],
  copies: [1, 480, 200, "Shapes along the path"],
  stroke: [0.1, 12, 2.1, "Line thickness"],
  spin: [-1080, 1080, 0, "Degrees per 12 seconds"],
} as const;

export const reference = [
  ["paper #rrggbb", "Set the background hex colour."],
  ["ink #rrggbb", "Add a colour to the repeating gradient (up to 12)."],
  [
    "orbit turns lobes",
    "Set revolutions and ripples (1–12 each). Defaults to 2 and 3.",
  ],
  ...Object.entries(controls).map(([name, [min, max, value, description]]) => [
    name + " " + value,
    description + " (" + min + " to " + max + ").",
  ]),
  ["draw shape", "Finish with rings, frames or rays."],
];

export type Scene = Record<keyof typeof controls, number> & {
  paper: string;
  ink: string[];
  turns: number;
  lobes: number;
  shape: "rings" | "frames" | "rays";
};
export const limit = 4096;
type Result =
  | { scene: Scene; error?: never }
  | { scene?: never; error: { line: number; message: string } };

export function parse(source: string): Result {
  const scene: Scene = {
    ...(Object.fromEntries(
      Object.entries(controls).map(([name, values]) => [name, values[2]]),
    ) as Record<keyof typeof controls, number>),
    paper: "#0a0b0e",
    ink: [],
    turns: 2,
    lobes: 3,
    shape: "rings",
  };
  let line = 1;
  const fail = (message: string) => ({ error: { line, message } });
  if (source.length > limit)
    return fail("Keep the script within 4,096 characters.");
  let drawn = false;
  for (const [index, raw] of source.split("\n").entries()) {
    line = index + 1;
    if (line > 100) return fail("Keep the script within 100 lines.");
    const text = raw.trim();
    if (!text || text.startsWith("//")) continue;
    if (drawn) return fail("Move commands before draw.");
    const [key, arg, second, ...extra] = text.split(/\s+/);
    if (!arg || extra.length || Boolean(second) !== (key === "orbit"))
      return fail(
        key === "orbit"
          ? "Use orbit turns lobes."
          : "Use a command and one value.",
      );
    if (key === "paper" || key === "ink") {
      if (!/^#[\da-f]{6}$/i.test(arg))
        return fail("Use six hex digits, e.g. #ff5722.");
      if (key === "paper") scene.paper = arg;
      else if (scene.ink.length < 12) scene.ink.push(arg);
      else return fail("Use up to 12 ink colours.");
    } else if (key === "orbit") {
      if (![arg, second].every((n) => /^([1-9]|1[0-2])$/.test(n)))
        return fail("Use two whole numbers from 1 to 12.");
      scene.turns = Number(arg);
      scene.lobes = Number(second);
    } else if (key === "draw") {
      if (arg !== "rings" && arg !== "frames" && arg !== "rays")
        return fail("Choose rings, frames or rays.");
      scene.shape = arg;
      drawn = true;
    } else if (Object.hasOwn(controls, key)) {
      const name = key as keyof typeof controls;
      const [min, max] = controls[name];
      const n = Number(arg);
      const whole = name !== "stroke";
      if (
        !/^-?\d+(\.\d+)?$/.test(arg) ||
        n < min ||
        n > max ||
        (whole && !Number.isInteger(n))
      )
        return fail(
          "Use a " +
            (whole ? "whole number" : "number") +
            " from " +
            min +
            " to " +
            max +
            ".",
        );
      scene[name] = n;
    } else return fail("Unknown command. Check the reference.");
  }
  if (!drawn) return fail("Finish with draw rings, frames or rays.");
  if (!scene.ink.length) scene.ink.push("#ff5722");
  return { scene };
}
