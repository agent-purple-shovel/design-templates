export type Turn = {
  parent: number;
  forkOf?: number;
  title: string;
  prompt: string;
  reply: string;
};
export const story: Turn[] = [
  {
    parent: -1,
    title: "Story brief",
    prompt:
      "Sketch a short story about a woman returning to the coastal town where she grew up.",
    reply:
      "Mara arrives on the last ferry with a brass key and a letter from her brother. He wants her to sell their mother’s house before winter.\n\nGive her one tide to make up her mind. By low water she’ll be able to walk out to the old light and read the message they carved there as children.",
  },
  {
    parent: 0,
    title: "First draft",
    prompt:
      "Write the opening scene. Start on the ferry as the headland comes into view.",
    reply:
      "Mara saw the lighthouse first. The ferry had just rounded the headland and the whole town lay ahead of her, smaller than she remembered.\n\nShe put a hand in her pocket. The key was there, along with the letter she had been meaning to answer for three weeks.\n\nOn the wharf, a man in a yellow coat stood beside a blue ute.",
  },
  {
    parent: 1,
    title: "Lyrical",
    prompt:
      "Rewrite the opening with a more lyrical voice. Let the landscape carry the emotion, and keep Mara’s thoughts just below the surface.",
    reply:
      "The sea had been folding itself into the same blue pleats for twenty years, and still Mara knew exactly where the headland would break the line of it.\n\nFirst the white needle of the lighthouse, then the dark shoulder of the hill. Below it, the houses gathered close to the water as if they had come down to drink.\n\nIn her coat pocket the brass key had taken on the warmth of her hand. On the wharf, a man in a yellow coat stood beside a blue ute.",
  },
  {
    parent: 1,
    title: "Minimal",
    prompt:
      "Strip the opening back. Use short sentences and leave room for the reader to fill in the silence.",
    reply:
      "Twenty years away. Mara still knew where the headland would break the line of the sea.\n\nFirst the lighthouse, then the hill. The houses below it were smaller than she remembered.\n\nIn her coat pocket the brass key was warm. On the wharf, a man in a yellow coat stood beside a blue ute.",
  },
];
export function letter(index: number) {
  return index < 2
    ? ""
    : index <= 27
      ? String.fromCharCode(index + 63)
      : String(index - 1);
}
export function nameOf(index: number) {
  return letter(index) ? "Branch " + letter(index) : story[index].title;
}
const scenes = [
  [
    "The lantern room was empty. Across the glass ran a single crack, fine as a hair, dividing the bay in two.",
    "From the lighthouse Mara could see the whole route home. Even from here she could pick out the gap in the hedge where they used to slip through.",
  ],
  [
    "‘You kept it,’ he said.\n\nMara held the key up to the light. ‘You changed the lock?’",
    "‘How long have we got?’ she asked.\n\nHe looked down at the wet steps. ‘If we leave now, long enough.’",
  ],
  [
    "Rain moved across the bay in long grey strokes. It reached the wharf just as the last of the passengers stepped ashore.",
    "A southerly came up. Out beyond the headland, a dark seam of weather drew the sky and the water together.",
  ],
  [
    "The ferry eased against the tyres. A deckhand threw a rope and the man in yellow caught it without looking up.",
    "At the foot of the gangway Mara stopped. Someone had painted the boards a bright unlikely blue.",
  ],
  [
    "The house still smelt of lemons. In the kitchen a bowl of them sat on the sill, each one wrapped in a square of newspaper.",
    "At the gate she found her name in the wet cement. Someone had traced the letters carefully, right down to the backwards R.",
  ],
];
const endings = [
  "Neither of them moved.",
  "A gull turned in the wind, showing the clean white underside of its wings.",
  "She folded the letter once more and put it away.",
  "For a moment she could hear her brother laughing.",
];
export function sample(prompt: string, parent: number): Turn {
  const original = story.find((t) => t.prompt === prompt);
  if (original) return { ...original, parent };
  const key = prompt.toLowerCase();
  const seed = Array.from(key).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) >>> 0,
    0,
  );
  const subject = [
    /lighthouse|beacon|lantern/,
    /dialogue|talk|speak/,
    /rain|storm|weather|wind/,
    /wharf|ferry|sea/,
    /house|home/,
  ].findIndex((pattern) => pattern.test(key));
  const scene = scenes[subject < 0 ? seed % scenes.length : subject];
  const short = /short|spare|minimal|brief/.test(key);
  return {
    parent,
    prompt,
    title:
      ["The light", "Dialogue", "Weather", "Arrival", "Home"][subject] ??
      "Variation",
    reply:
      scene[seed % 2] +
      (short ? "" : "\n\n" + endings[(seed >>> 4) % endings.length]),
  };
}
