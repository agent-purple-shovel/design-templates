# Agent Purple Design Templates

Original, interactive front ends under the MIT licence. Dispatch is a courier board with local assignment and filtering. All data resets on reload.

## Run a template

Use Node 22.18+ and npm. Run `npm ci`, then `npm run dev -- dispatch`. Open the local URL printed by Vite.

To edit in Design Studio, copy just the template's `src/` directory into a fresh artefact folder, keeping `src/App.tsx` as its entry point. Never overwrite existing user work.

## Build and distribute

Run `npm run lint` and `npm run package` in a clean checkout. The latter checks types, exercises interactions, validates source and builds static previews. Each preview gets its own HTML, JavaScript and Tailwind CSS. No application checkout or backend is required.

- `dist/catalogue.json` lists the schema version and template records. Paths are relative to the catalogue URL.
- `dist/<slug>/index.html` previews one template.
- `dist/<slug>/source.json` contains the entry path and a map of relative file paths to editable source strings. The catalogue SHA-256 covers the exact JSON bytes.

Publish only reviewed builds under immutable revision paths on a separate static origin. Treat all templates as untrusted code. Checks catch common mistakes and provide no sandbox. A consuming app must isolate previews, verify source against a trusted catalogue, revalidate every path and enforce user ownership before saving. This repository does not publish, import into accounts or store private work.

## Contribute

Give each builder the [same assignment](AGENTS.md) with a different slug, audience, user task and visual direction. Submit one folder per pull request.

The starter follows [React createRoot](https://react.dev/reference/react-dom/client/createRoot), [Vite's build API](https://vite.dev/guide/api-javascript.html#build) and [Tailwind's Vite integration](https://tailwindcss.com/docs/installation/using-vite). React is the editable format. A future [Astro integration](https://docs.astro.build/en/guides/integrations-guide/react/) can render website templates and hydrate interactive sections separately.
