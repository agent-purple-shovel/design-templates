# One template per assignment

The coordinator gives each builder a unique slug and a separate checkout based on main. Use this brief for every variation.

> Build `<slug>` for `<audience>`. Help them complete `<primary task>`. Use `<visual direction>` and demonstrate `<key interactions and edge case>`. Follow this repository's AGENTS.md. Return the pull request, preview instructions and verification results.

## Build

1. Work only in `templates/<slug>/`. Use a new lower-case, hyphenated slug. If it already exists, stop and report the collision. Never edit a shared index, dependencies or another template.
2. Follow Dispatch's file structure. Set name, category and description in `template.json`. Export the default React component from `src/App.tsx`. Keep all data and components under that same src folder.
3. Use React 19, TypeScript, Tailwind 4 and optional lucide-react icons. Use static relative imports and literal utility classes. No external assets, network calls, storage, secrets, tracking or backend. Use fictional data and original designs suitable for public MIT distribution. References inform layout and intent only. Never commit screenshots or private briefs.
4. Give every visible control a useful local action. Include a reversible state change, a relevant empty or error state, keyboard access, visible focus and responsive phone and desktop layouts.
5. Add a top-level `interaction.test.mjs` inside your template folder. Exercise the main task and an edge case using the Dispatch test as a guide.

## Verify and submit

Run `npm ci` and `npm run dev -- <slug>`. Check phone and desktop widths and keyboard navigation when a browser is available. Format only your folder with `npx prettier --write templates/<slug>`. Run `npm run lint` and `npm run package`. Submit a focused pull request into main with interaction coverage and any unverified checks. Never deploy.
