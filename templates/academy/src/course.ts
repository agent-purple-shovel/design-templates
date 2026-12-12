export const colours = {
  Cobalt: "#224ac7",
  Ochre: "#f2a61a",
  Coral: "#ef6440",
  Indigo: "#192756",
  Mist: "#a5cfea",
  Slate: "#687791",
  Teal: "#168183",
  Violet: "#7151ac",
};
export type Shade = keyof typeof colours;
type Lesson = {
  title: string;
  lines: string[];
  seconds: number;
  summary: string;
  beats: string[];
  options: Shade[];
  correct: Shade;
  task: string;
  hint: string;
};
export const lessons: Lesson[] = [
  {
    title: "The colour wheel",
    lines: ["The colour", "wheel"],
    seconds: 32,
    summary:
      "Map the colours of a seaside town onto an artist’s colour wheel. Each family of colour, such as blue or red, is called a hue.",
    beats: [
      "Start with blue on the wheel. Watch the sea change hue.",
      "Move through violet towards red. Neighbouring hues share a colour.",
      "Pass yellow and green to return to blue.",
    ],
    task: "Choose the sea colour between blue and green.",
    options: ["Violet", "Coral", "Teal"],
    correct: "Teal",
    hint: "Teal has a little blue and a little green.",
  },
  {
    title: "Hue, value & saturation",
    lines: ["Hue, value", "& saturation"],
    seconds: 40,
    summary:
      "See how one blue can go from pale sky to deep water. Value describes lightness, while saturation describes how vivid a colour appears.",
    beats: [
      "Keep the blue hue and watch the water get lighter.",
      "Now lower saturation. The blue becomes grey.",
      "Restore saturation to give the sea a vivid blue.",
    ],
    task: "Give the sea the lightest value in this palette.",
    options: ["Indigo", "Mist", "Cobalt"],
    correct: "Mist",
    hint: "The palest blue reflects the most light.",
  },
  {
    title: "Warm & cool colours",
    lines: ["Warm &", "cool colours"],
    seconds: 36,
    summary:
      "Explore how warm and cool colours shape the mood of a scene, create depth and guide the eye through a composition.",
    beats: [
      "A warm sun stands out against the cool blue water.",
      "Cool the sun to blue. Notice how it recedes.",
      "Bring back the golden warmth. The sun draws your eye again.",
    ],
    task: "Make the sun stand out against the blue sea with a warm hue.",
    options: ["Cobalt", "Ochre", "Teal"],
    correct: "Ochre",
    hint: "Yellow and orange hues feel warm beside blue.",
  },
  {
    title: "Colour harmony",
    lines: ["Colour", "harmony"],
    seconds: 34,
    summary:
      "Build an analogous palette with neighbours on the colour wheel. Link cool blues to blue-greens for a quiet, unified landscape.",
    beats: [
      "Look for the shared blue in sea and hills.",
      "Shift the hills towards green. Teal bridges both hues.",
      "A small step around the wheel keeps the colours related.",
    ],
    task: "Choose a blue-green neighbour for the blue hills.",
    options: ["Ochre", "Teal", "Coral"],
    correct: "Teal",
    hint: "Teal shares blue with the hills.",
  },
  {
    title: "Contrast & balance",
    lines: ["Contrast", "& balance"],
    seconds: 38,
    summary:
      "Complementary hues sit opposite each other on the wheel. Use a small area of orange to balance a much larger field of blue.",
    beats: [
      "Blue and orange face each other on an artist’s wheel.",
      "A large orange sun competes with the water.",
      "Shrink the orange accent to balance the scene.",
    ],
    task: "Add an orange-red accent opposite the blue family.",
    options: ["Coral", "Indigo", "Slate"],
    correct: "Coral",
    hint: "Coral brings a hint of orange to this cool palette.",
  },
  {
    title: "Building a palette",
    lines: ["Building", "a palette"],
    seconds: 42,
    summary:
      "Give each colour a job. Start with a dominant blue, support it with a softer blue and finish with a warm accent.",
    beats: [
      "Cover the largest area in a dominant blue.",
      "Use a muted blue to support the main hue.",
      "Add a bright accent to lead the eye to the sun.",
    ],
    task: "Keep the sun as the focal point with a muted blue sea.",
    options: ["Cobalt", "Ochre", "Slate"],
    correct: "Slate",
    hint: "Slate is a greyed blue with low saturation.",
  },
];
export const questions = [
  {
    prompt: "What names a colour family such as blue?",
    choices: ["Value", "Hue", "Saturation"],
    answer: "Hue",
    why: "Hue names the family. Value measures lightness and saturation describes intensity.",
  },
  {
    prompt: "Which hue gives a cool blue scene a warm accent?",
    choices: ["Teal", "Indigo", "Ochre"],
    answer: "Ochre",
    why: "Ochre brings yellow-orange warmth to a cool composition.",
  },
  {
    prompt: "Where do complementary colours sit on the wheel?",
    choices: ["Opposite", "Side by side", "In the same segment"],
    answer: "Opposite",
    why: "Opposing hues create strong colour contrast, like orange beside blue.",
  },
];
export function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}
