const conversions = {
  g: ["g", 1],
  kg: ["g", 1000],
  ml: ["ml", 1],
  l: ["ml", 1000],
  whole: ["whole", 1],
  bunch: ["bunch", 1],
} as const;

export type Recipe = {
  course: string;
  title: string;
  description: string;
  serves: number;
  ingredients: (
    [string, number, keyof typeof conversions] | [string, "to taste"]
  )[];
};

type Item = {
  key: string;
  name: string;
  unit: string;
  total: number;
  parts: { title: string; amount: number }[];
};

export function shoppingList(recipes: Recipe[], covers: number) {
  const items = new Map<string, Item>();
  for (const { title, serves, ingredients } of recipes) {
    for (const [name, amount, unit] of ingredients) {
      const [measure, factor] = unit ? conversions[unit] : ["to taste", 1];
      const key = JSON.stringify([name, measure]);
      const item: Item = items.get(key) ?? {
        key,
        name,
        unit: measure,
        total: 0,
        parts: [],
      };
      const scaled =
        amount === "to taste" ? 0 : (amount * factor * covers) / serves;
      item.total += scaled;
      item.parts.push({ title, amount: scaled });
      items.set(key, item);
    }
  }
  return Array.from(items.values());
}

export function quantity(amount: number, unit: string) {
  if (unit === "to taste") return unit;
  return Number(amount.toFixed(3)) + " " + unit;
}
