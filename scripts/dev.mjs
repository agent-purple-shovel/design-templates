import { createServer } from "vite";
import { collect } from "./catalogue.mjs";
import { config } from "./preview.mjs";
const slugs = collect().map((e) => e.record.slug);
const slug = process.argv[2] ?? slugs[0];
if (!slugs.includes(slug))
  throw Error("Choose a template from " + slugs.join(", "));
const server = await createServer(config(slug));
await server.listen();
server.printUrls();
