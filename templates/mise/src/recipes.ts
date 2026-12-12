import type { Recipe } from "./shopping";

export const edition = {
  title: "Sunday Supper",
  season: "Autumn",
  issue: "Nº 06",
};
export const supper: Recipe[] = [
  {
    course: "Antipasto",
    title: "Fennel & pear",
    description: "Shaved fennel, ripe pear, lemon and pecorino",
    serves: 4,
    ingredients: [
      ["Fennel", 200, "g"],
      ["Pear", 2, "whole"],
      ["Lemon", 1, "whole"],
      ["Pecorino", 60, "g"],
      ["Olive oil", 30, "ml"],
      ["Sea salt", "to taste"],
    ],
  },
  {
    course: "Secondo",
    title: "Braised pork",
    description: "Pork shoulder, wild fennel and white wine",
    serves: 4,
    ingredients: [
      ["Pork shoulder", 0.8, "kg"],
      ["Fennel", 0.1, "kg"],
      ["White wine", 0.25, "l"],
      ["Olive oil", 20, "ml"],
      ["Sea salt", "to taste"],
    ],
  },
  {
    course: "Dolce",
    title: "Pears in vino",
    description: "Poached pears, lemon peel and mascarpone",
    serves: 4,
    ingredients: [
      ["Pear", 4, "whole"],
      ["White wine", 500, "ml"],
      ["Lemon", 1, "whole"],
      ["Sugar", 120, "g"],
      ["Mascarpone", 200, "g"],
    ],
  },
];
