import {
  questions,
  type Specimen,
  type Trait,
  type Values,
} from "./collection";
export type Answers = { [K in Trait]?: Values[K] | "Not sure" };

function conflicts({ traits }: Specimen, answers: Answers) {
  return questions
    .map((q) => q.key)
    .filter(
      (k) =>
        answers[k] &&
        answers[k] !== "Not sure" &&
        traits[k] &&
        answers[k] !== traits[k],
    );
}

export function findMatches(items: Specimen[], answers: Answers) {
  return items.filter((item) => !conflicts(item, answers).length);
}

// Offer only minimal sets of observations to relax, including multi-answer conflicts.
export function repairs(items: Specimen[], answers: Answers) {
  const sets = items.map((item) => conflicts(item, answers));
  return sets
    .filter(
      (keys, i) =>
        keys.length &&
        !sets.some(
          (other, j) =>
            (other.length < keys.length || j < i) &&
            other.every((k) => keys.includes(k)),
        ),
    )
    .map((keys) => {
      const revised = { ...answers };
      for (const key of keys) revised[key] = "Not sure";
      return { keys, revised, count: findMatches(items, revised).length };
    });
}
export function differences(items: Specimen[]) {
  return questions.filter(
    ({ key }) =>
      new Set(items.map((s) => s.traits[key]).filter(Boolean)).size > 1,
  );
}

// Revisit the most recent answer that actually removed an alternative.
export function explainMatch(
  items: Specimen[],
  answers: Answers,
  match: Specimen,
) {
  for (const key of (Object.keys(answers) as Trait[]).reverse()) {
    const value = answers[key];
    if (!value || value === "Not sure") continue;
    const others = findMatches(items, { ...answers, [key]: "Not sure" }).filter(
      (s) => s !== match,
    );
    if (!others.length) continue;
    const alternative =
      others.length === 1 ? others[0].name : others.length + " other specimens";
    return `The ${key} (${value.toLowerCase()}) separates ${match.name} from ${alternative}.`;
  }
}
