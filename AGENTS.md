# Working on this repo

- Read "Architecture" in [README.md](README.md) before adding data, a route or a card. Copy `src/live/weather.ts`, its route and `use-weather.ts` for a new live API.
- Run `pnpm check` before you finish. It also refreshes `schema.json` and `sanity.types.ts`; commit them when they change.
- Visual changes follow [DESIGN.md](DESIGN.md).
- Read [VOICE.md](VOICE.md) before writing, changing or suggesting any copy, in code or in Sanity. That includes page titles, search descriptions, alt text and button labels. Check each line against it before you show it or publish it, also when a copywriting or SEO skill says otherwise.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
