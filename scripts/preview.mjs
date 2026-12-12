import tailwind from "@tailwindcss/vite";
import { resolve } from "node:path";
export function config(slug) {
  return {
    root: "preview",
    base: "./",
    plugins: [
      {
        name: "template-styles",
        enforce: "pre",
        transform(code, id) {
          if (id.endsWith("/preview/style.css"))
            return code.replace(
              "../templates",
              "../templates/" + slug + "/src",
            );
        },
      },
      tailwind(),
    ],
    resolve: {
      alias: { "@template": resolve("templates", slug, "src/App.tsx") },
    },
    build: { outDir: resolve("dist", slug), emptyOutDir: false },
  };
}
