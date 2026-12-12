import {
  Image,
  Type,
  AlignLeft,
  MousePointer2,
  Minus,
  Sun,
} from "lucide-react";

export const kinds = {
  Masthead: { icon: Sun, value: "Wayfarer", hint: "Publication name" },
  Illustration: {
    icon: Image,
    value: "Lemons and sailboats on the Amalfi Coast",
    hint: "Image description",
  },
  Heading: { icon: Type, value: "The art of slow travel", hint: "Headline" },
  Paragraph: {
    icon: AlignLeft,
    value:
      "A winding road, a sun-warmed lemon, a swim before lunch. This week, we’re taking the long way along the Amalfi Coast.",
    hint: "Body copy",
  },
  Button: {
    icon: MousePointer2,
    value: "Explore the coast",
    hint: "Button label",
  },
  Divider: { icon: Minus, value: "", hint: "" },
};
export type Kind = keyof typeof kinds;
export const types = Object.keys(kinds) as Kind[];
export type Block = { id: number; kind: Kind; value: string; variant: boolean };

export function createBlock(kind: Kind, id: number): Block {
  return { id, kind, value: kinds[kind].value, variant: false };
}
export const audiences = [
  { name: "All subscribers", size: 12840 },
  { name: "New subscribers", size: 960 },
  { name: "Frequent readers", size: 4860 },
];
export const initial = {
  subject: "A slower summer on the Amalfi Coast",
  preview: "Hidden coves, lemon groves and long lunches.",
  audience: 0,
  blocks: types.slice(0, -1).map(createBlock),
};
export type Draft = typeof initial;

export function validate({ subject, blocks }: Draft) {
  if (!subject.trim()) return "Add a subject line before sending.";
  if (!blocks.some((b) => b.kind === "Paragraph" || b.kind === "Heading"))
    return "Add a heading or paragraph before sending.";
  return "";
}
export function move(blocks: Block[], from: number, to: number) {
  const next = [...blocks];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export const previous = {
  subject: "Postcards from Palermo",
  audience: 0,
  blocks: initial.blocks,
  preview: "A morning at the markets.",
};
