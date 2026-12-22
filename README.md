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
| `pnpm preview <name>` | Record the videos of a project, see [Previews](#previews). |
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
- **Search results and share cards**: every page describes itself with `pageMetadata` (`src/lib/page-metadata.ts`). The name and the home page's title and description are in `src/lib/site.ts`, and the structured data in `src/lib/structured-data.ts`.
- **Live data** has one answer type per API in `src/live`, shared by the route and its card. Routes are made with `liveRoute` and call other services with `fetchUpstream`, which keeps outages away from deploys. Components read them with a hook from `createLiveData`.
- **GitHub stars**: `{stars}` in a project's outcome becomes the current number for the GitHub repo it links to, renewed every hour (`src/live/github-stars.ts`).
- **Favicons** beside "Seen in" entries come from the sites they link to, renewed every hour (`src/live/favicon.ts`).
- **Project videos**: all three are under "Videos" on a project. The demo plays on its page when asked, the page preview loops there by itself, and the card clip loops on hover. See [Previews](#previews).
- **Campaign page**: the page a project was sold on, such as a Kickstarter, as one long picture cut into images. The project page shows it in a frame that scrolls.
- **"Seen in"** entries live on projects. The home page collects them, so add them only there.
- **Categories, roles and kinds of "Seen in" entries** are defined in `src/config/taxonomy.ts`, for the schemas and the site. Their slugs and ids are saved in Sanity and used in links, so changing one needs a content migration.
- **What a project is made with** is its `stack` field, whose help text in the Studio says what belongs there. Names are spelled as in `src/config/stack.ts`. The site corrects known names, and the Studio warns about other spellings and new names.
- **The profile** is one fixed document (`profileId` in `src/sanity/env.ts`).
- **`src/components/ui`** is shadcn's code, kept whole. Restyle it from `globals.css` or with a wrapper.

ESLint enforces the first two.

### Previews

`pnpm preview fh5ve` records the FH5VE store and puts the videos in `previews/`, for Sanity: `fh5ve.mp4` is the page preview and `fh5ve-card.mp4` the card clip. `fh5ve.jpg` is the first frame, for a main image that matches. It needs ffmpeg and, once, `pnpm exec playwright install chromium`.

- **Another site** is a file in `scripts/previews/routes`, listed in `record.mts`. It says what to click, and has to end where it started so the video loops.
- **Artwork**: `pnpm preview <name> <image> <image> …` cuts from one image to the next instead of a site. Each fills the 16:9 frame and what sticks out is cropped off, so keep the subject in the middle.
- **Existing video**: `scripts/make-clip.sh` cuts a card clip from it.

The recorder moves the page's clock one frame at a time and only once everything has loaded, so loading never shows and no frame is dropped.

### Waiting for a page

The `post` type and its queries are ready for the blog, and `HobbiesCard` holds the hobbies. Posts take the same blocks as project write-ups, so `ArticleBlocks.tsx` can render both.
