import { build } from "vite";
import { config } from "./preview.mjs";
import { readFileSync } from "node:fs";
for (const { slug } of JSON.parse(readFileSync("dist/catalogue.json", "utf8"))
  .templates) {
  await build(config(slug));
}
