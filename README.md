# felixha.com

Felix Ha's portfolio: a Next.js site with its content in Sanity.

- [PRODUCT.md](PRODUCT.md): who it is for and what is planned
- [DESIGN.md](DESIGN.md): how it looks and moves
- [VOICE.md](VOICE.md): how copy written as Felix sounds

## Run it

```bash
pnpm install
cp .env.example .env.local   # then fill in the Sanity project ID and dataset
pnpm dev
```

The site is at http://localhost:3000 and Sanity Studio at `/studio`. Everything else in `.env.example` is optional: a live card without its keys shows placeholder data or says it is unavailable.

| Command | Use |
| --- | --- |
| `pnpm check` | Refreshes the Sanity types, then checks lint, types, tests and unused code. Run it before you commit. |
| `pnpm typegen` | Update `schema.json` and `sanity.types.ts` after changing a schema or a query. |
| `pnpm build` | What a deploy runs: lint errors, tests, then the build. |

## Architecture

```
src/app          routes: they load data and hand it to components
src/components   what the site shows
src/live         data from other services (weather, homelab, last deploy, GitHub stars) and the contact email
src/sanity       the Studio's schemas and everything read from Sanity
src/config       fixed lists and settings
src/lib          logic without React or data loading
```

- **Content** comes in through `src/sanity/lib/content.ts` only. A new query goes in `queries.ts` and gets a typed function there. Take a component's types from `content.ts` too. A build without Sanity or the profile fails on purpose, so it never publishes empty pages.
- **Live data** has one answer type per API in `src/live`, shared by the route and its card. Routes are made with `liveRoute` and call other services with `fetchUpstream`, which keeps outages away from deploys. Components read them with a hook from `createLiveData`.
- **GitHub stars**: `{stars}` in a project's outcome becomes the current number for the GitHub repo it links to, renewed every hour (`src/live/github-stars.ts`).
- **Demo videos**: a project's "Demo video" plays on its page. Its optional card clip loops on hover; cut one with `scripts/make-clip.sh`.
- **"Seen in"** entries live on projects. The home page collects them, so add them only there.
- **Categories, roles and kinds of "Seen in" entries** are defined in `src/config/taxonomy.ts`, for the schemas and the site. Their slugs and ids are saved in Sanity and used in links, so changing one needs a content migration.
- **The profile** is one fixed document (`profileId` in `src/sanity/env.ts`).
- **`src/components/ui`** is shadcn's code, kept whole. Restyle it from `globals.css` or with a wrapper.

ESLint enforces the first two.

### Waiting for a page

The `post` type and its queries are ready for the blog, and `HobbiesCard` holds the hobbies. Posts take the same blocks as project write-ups, so `ArticleBlocks.tsx` can render both.
