---
name: Felix Ha portfolio
description: A bench instrument that happens to be a portfolio. Near-monochrome, gridded, lit from above.
colors:
  background: "oklch(0.998 0.004 295)"
  background-dark: "oklch(0.142 0.008 295)"
  foreground: "oklch(0.145 0.008 295)"
  foreground-dark: "oklch(0.985 0.004 295)"
  card: "oklch(0.998 0.004 295)"
  card-dark: "oklch(0.202 0.009 295)"
  muted: "oklch(0.97 0 0)"
  muted-dark: "oklch(0.267 0.010 295)"
  muted-foreground: "oklch(0.556 0 0)"
  muted-foreground-dark: "oklch(0.708 0.008 295)"
  primary: "oklch(0.205 0 0)"
  primary-dark: "oklch(0.922 0 0)"
  primary-foreground: "oklch(0.985 0 0)"
  role-designer: "oklch(0.88 0.14 22)"
  role-designer-dark: "oklch(0.76 0.24 22)"
  role-engineer: "oklch(0.88 0.15 142)"
  role-engineer-dark: "oklch(0.76 0.25 142)"
  role-maker: "oklch(0.85 0.17 250)"
  role-maker-dark: "oklch(0.74 0.26 250)"
  role-text: "oklch(0.12 0.005 0)"
typography:
  display:
    fontFamily: "Allo"
    fontSize: "3.75rem"
    fontWeight: 400
  title:
    fontFamily: "Allo"
    fontSize: "1.125rem"
  body:
    fontFamily: "Geist Sans"
    fontSize: "0.875rem"
  label:
    fontFamily: "Geist Mono"
    fontSize: "0.75rem"
    letterSpacing: "0.1em"
  readout:
    fontFamily: "Allo"
    fontSize: "2.25rem"
    lineHeight: 1
rounded:
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.625rem"
  xl: "0.875rem"
spacing:
  gutter: "1rem"
  navbar: "4rem"
  rail: "2rem"
  card: "1rem"
  section: "1rem"
  stack: "0.75rem"
  cluster: "0.5rem"
  inline: "0.375rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    height: "2rem"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "{spacing.card}"
  role-keycap-designer:
    backgroundColor: "{colors.role-designer}"
    textColor: "{colors.role-text}"
  role-keycap-engineer:
    backgroundColor: "{colors.role-engineer}"
    textColor: "{colors.role-text}"
  role-keycap-maker:
    backgroundColor: "{colors.role-maker}"
    textColor: "{colors.role-text}"
---

# Design System: Felix Ha portfolio

The code holds the values: `src/app/globals.css` for colour, card lighting and radii, `src/app/tokens.css` for spacing and small type. If this file disagrees with them, they win and this file needs the fix. Audience, tone and product limits are in `PRODUCT.md`.

## Overview

**Creative North Star: "The Bench Instrument"**

The site reads as a piece of equipment someone built: a ruled frame, live readouts, labelled panels and keys that press. The surface is almost monochrome, so the work and three role colours carry the hue.

Two things make it physical and digital at once. Objects are lit from above and cast small shadows. Decoration is made of visible pixels: pixel type for the moving project titles and a one-bit dither behind the live data.

**Key Characteristics:**
- Near-monochrome in both themes, with colour reserved for roles, status and project images
- Visible structure: a ruler rail, grid lines and hairline borders
- One light source, above, for every raised object
- One texture: Bayer dither
- Dense, real data, set in mono

## Colors

Neutrals with a trace of violet, and three saturated role colours.

### Primary
- **Ink** (`primary`): buttons and the highest-contrast actions. It inverts with the theme.

### Secondary
- **Designer red, Engineer green, Maker blue** (`role-*`): one colour per role, following R, G, B. Each has a matching `-shadow` for the keycap's side and an `-icon` tone.

### Neutral
- **Background, card, muted**: close steps. In dark mode the card is lighter than the page; in light mode they match, and the outline and shadow separate them.
- **Muted foreground**: labels and secondary values.

### Named Rules
**The Role Colour Rule.** Red, green and blue from this set always mean Designer, Engineer and Maker. Never use them as general accents.

## Typography

**Display Font:** Allo (`font-display`)
**Body Font:** Geist Sans (`font-sans`)
**Label Font:** Geist Mono (`font-mono`, also the default for bare headings)
**Accent Font:** Geist Pixel Square (`font-pixel`)

### Hierarchy
- **Display**: Allo at regular weight for the hero, page titles and menu links. It keeps the font's own letter spacing, because its capitals and narrow letters run together when tightened.
- **Section name**: Allo at regular weight, the largest type on the sheet apart from its one headline figure. It grows with the screen, and the figures grow with it, so no other figure passes the name of its section.
- **Title**: Allo at medium weight for the names of projects, categories and the sheet's rows (`SHEET_NAME_TEXT`), so a name looks the same on a card and in a row.
- **Body**: Geist Sans for prose and descriptions. In rows of the sheet it has two tones: the foreground colour for what the row says, such as a figure's label, an article's title or a job, and `muted-foreground` for what supports it: descriptions, sources, kinds. Dates in the timeline are a step smaller.
- **Label**: Geist Mono, uppercase and widely tracked, for live card titles and field names. Values use tabular figures. Buttons are mono and uppercase at normal tracking.
- **Readout**: Allo for the headline of every live card, with tabular figures where the number changes.
- **Accent**: Geist Pixel for the project title marquee.

### Named Rules
**The Pixel Rule.** Pixel type is for a moving display, not for headings, live numbers or copy.

## Layout

- The home page fills one screen from `md` up: introduction and categories on the left, live cards on the right. Below `md` it stacks and the live cards become a swipeable row. A narrow "All projects" card runs down the left side of the four category cards, its label in uppercase Allo reading upwards, so it takes no height. The hero comes in as introduction, "All projects", category cards; below `md` the live cards follow, from `md` up they come in beside the introduction.
- Below that screen the home page is one ruled sheet. It continues the hero's frame and, from `lg` up, its five-column grid. Each section opens with a full-width band in `muted` at 50%, holding its name in Allo and its icon, lit along its top edge. The name sits low in the band, with three times as much space above it as below (`section-break`), so the widest gap on the sheet is always the one between two sections. Rows below put their own name in the first column and their content in the other four (`SHEET_ROW`); prose and project cards take the full width. Hairlines separate sections and rows, never a card around a section. The sections and their order come from Sanity, and `HomeSections.tsx` renders one component per type.
- A project page is a split view from `lg` up: the nameplate stays in place on the left and the work scrolls on the right. The nameplate takes 40% of the window up to 40rem, so on a wide screen it is the same width on every project and the work gets the rest. The page itself scrolls. Below `lg` the nameplate becomes a block above the work, and the next project comes after it. It also comes after the work in a split view less than 48rem high, where the nameplate has no room for it (`tall`).
- An article with three or more sections starts with a section index, a bar that stays at the top of the column while reading.
- Article text keeps a readable measure. Media can run to both edges of its column.
- A fixed ruler rail runs down the left edge from `lg` up and follows the scroll position. On a project page it stays at 0, like the nameplate beside it.
- Spacing uses the role-named tokens in `tokens.css`, enforced by the `local/design-tokens` lint rule. Pick by role, not by value.
- Live cards are `DataCard`s: they show sections by priority until the space runs out. Set priorities rather than adding height breakpoints. They all read in the same order: a `DataCardHeadline`, the thing it measures (chart, gauges, commit), then `DataCardFact` rows. Say each fact once, and keep colour for states that need attention.

### Page transitions
Pages fade in over the one they replace. A project page wipes in from the rail, except from another project. The navbar and ruler rail stay in place. With reduced motion pages switch at once. Every page goes through `PageTransition`.

## Elevation & Depth

Objects sit on the page; they don't float above it. Everything raised is lit from above.

### Shadow Vocabulary
- **Card**: a highlight along the top edge, brightest left of centre, plus a faint sheen and a tight contact shadow. Set on `[data-slot="card"]` from the `--rim`, `--card-sheen` and `--card-shadow` tokens, so every card has it. On white cards the shadow does most of the work.
- **Top edge**: the card's highlight on its own, without sheen or shadow. Every button with a surface has it, and so do outlined toggles like the category filters and the name bands of the home page's sheet, through `.lit-edge`. Ghost and link buttons stay flat. It is a 0.5px hairline on high-density screens and 1px elsewhere, and hardly shows on white.
- **Keycap**: a top highlight and a hard, role-coloured side. The key travels down as the side shortens when pressed.

### Named Rules
**The One Light Rule.** Highlights go on top edges and shadows fall below. Never light an object from another side or give it a glow.

## Shapes

- Softly rounded cards, buttons and fields, all derived from `--radius`. Badges are pills.
- Hairline rings and borders at low opacity.
- Straight grid lines and diagonals in the background (`GridBackground`).
- Icons are Phosphor; regular weight in the interface, duotone as the source for dithered watermarks.

## Components

### Buttons
Compact and mechanical: mono uppercase labels that move down 1px when pressed. Use the shadcn variants for focus and disabled states; outline and ghost buttons take the dithered hover. Buttons with a surface catch the light on their top edge.

On a screen with only a message, the action has no surface: `link` when it goes to another page, `ghost` when it acts on this one, like clearing a filter or trying again.

### Cards
A card is an object: something to press, something with live data, or the facts of a project. Text and lists sit straight on the page, and a card never holds another card or panel.

Slabs with the lighting above. Category cards invert to ink on hover; project cards start with the image, and the highlight is drawn over it. On the projects page, cards that stay when the category filter changes slide to their new places, new ones come in from just below, and the others are gone at once. With reduced motion the cards that stay jump there. Hovering a project card, or focusing it with the keyboard, plays its silent clip over the image, or the pixel title marquee when it has none; never both. The image zooms in slightly under the marquee, but stays still under a clip, so the clip fades in exactly over it and nothing is cropped. A play button in the image's bottom left corner marks cards with a clip, and pauses it while it plays. A ring turns inside it while the clip loads. A "Demo" badge marks projects with a video. On touch screens the clip nearest the middle of the screen plays once scrolling has stopped for a moment, and the title marquee never shows. With reduced motion the clip waits for that button, and with data saving on it does on touch screens.

### Project facts
The main image sits in a card. A project with a preview plays it there, as a silent loop with a pause button in the corner; with reduced motion or data saving on it waits for that button. From `lg` up everything in the column keeps the page's `gutter` from its edges, so it lines up with the menu button; the article's full-width blocks do too, with the cards' radius. Below `lg` the page is one column, and the cards become bands across it, through `WorkCard`: no corners, ring, shadow or edge light, and a rule between them. The article's full-width blocks run to both edges there as well, so the main image is never narrower than the images after it. An article that opens with a full-width block follows the facts like the next card: flush under a rule below `lg`, and at the cards' gap without a rule from `lg` up. A project with a demo has a "Play demo" button on that image, which can be pressed anywhere, and the video plays in its place, over the full width, until it is closed with the button in its top corner. A single image takes the full width. More images sit in a row in the same card, set apart by a `compact` gap. The main image takes half the row where the column is at least 48rem wide, and all of it below that. It sets the row's height, so nothing below moves while stepping through them, and each of the others is as wide as its own proportions make it at that height, without bars beside it. One that would be wider than the main image is shown whole in a frame of the main image's size instead. Step through them like this: swipe, use the arrow keys, pick one from the single row of small thumbnails under it, or use the two arrows at the end of that row, which are square and as tall as the thumbnails. The thumbnails of the images in view are marked, and there is no counter. When all of them are in view, those controls are left out. They never advance by themselves. Below it the facts share one card, a spec plate like the one on a piece of equipment, through `SpecSheet`: a ruled row per fact, its mono label in a 9rem column beside the value, on the value's baseline, and a rule between the columns. Below `sm` the label sits above the value. Below `lg` the outcome comes first in display type, then role, client, stack and tags. From `lg` up the outcome and role are on the nameplate instead, through `leadSpecs`, and the plate starts with the client. Stack and tags are plain names set apart by muted slashes, like the path in the ruler rail, never pills. "Seen in" entries come last, as ruled links in the value column, each with its site's icon. Facts without a value are left out, and so is the plate when it has none to show.

### Campaign page
The page a project was sold on, below its facts, in a card of 70% of the screen's height that scrolls on its own. It is a picture of a white page and stays white in dark mode. Prices, shipping and news of the time are cut out. At either end the scrolling carries on in the site.

### Figures
One figure per project leads, on the same column edge in every row, and the others are smaller beside it, on its baseline, from `md` up. A figure sits closer to its label than to anything else. Only the first project's lead figure is at display size, so the section has one headline. Sources are plain text links, quieter than the figures.

### Link rows
A row of the sheet that is one link, through `LinkRow`: its name in Allo in the first column, what it leads to beside it, an arrow at the end. The whole row inverts to ink. "Seen in" and the links use it. From `xl` up a "Seen in" entry is one line, with its title, kind and project on the same column lines as the figures; below that the kind and project go under the title.

A "Seen in" entry has the favicon of the site it links to before its name, 16px on a small white square, so dark ones stay visible in dark mode and on the inverted row. A globe stands in when a site has none. Section names and the titles of entries are set in title case (`titleCase`), however they are typed in Sanity.

"Seen in" shows five entries. The rest folds behind a row that looks like the others, "Show 7 more", and names the publications it hides. It opens in place and nothing above it moves. It is not a carousel, because visitors should be able to scan the publications without operating anything. A single extra entry is shown rather than folded.

### Contact
The email is an outlined "Show email" button until it is pressed. It then becomes the address as a filled button, with "Copy" beside it, in the same height. The address travels and widens out of the button it replaces, whichever side that was on, and copying draws a tick. With reduced motion both are there at once.

### Timeline
Work and education on one ruler: a tall mark per year, a short one per quarter and a square-ended bar per period, to scale. Ongoing periods are in ink and reach today; past ones are grey. Entries at the same company share a heading, and periods in the same role share a row with a gap between them. The dates are always written out beside the bars. The ruler stays below the navbar while the entries scroll past. Below `lg` the year lines fade out before they reach the text between the bars. Scrolling draws each bar from its start date; with reduced motion they are there at once.

### Share card
The picture links to the site show in chats and feeds: the dark hero in short, with the logo, the name in Allo, the three role keys, the ruler and the dithered goldfinch. Everything on it has to be readable at 400px wide. Projects use their main image instead.

### Role keycaps
The hero's three roles, as pressable keys. Small round versions mark roles on project cards, and go down once, one after the other, when the card is hovered or focused with the keyboard. With reduced motion they stay up.

### Nameplate
The panel of a project page, like the plate on a piece of equipment. From `lg` up the title, summary and badges are at its top, and the outcome and role, the link buttons and the way to the next project at its foot. The outcome and role are ruled rows like the spec plate's, from edge to edge of the panel, with their text on the title's edge. The photo as a dither takes the height the text leaves between the two, and fades out towards both. Below `lg` the panel is only as tall as its title, summary, badges and link buttons, with the dither as a strip under the navbar; the outcome and role are in the spec plate there. It has the surface of a card (`card` with `--card-sheen`), and the ruler rail takes the same one while the page is open, so the two read as one piece. The title is as large as its longest word and the window height allow, up to 4.5rem, or 3.5rem below `lg`. Links are separate buttons, the first one filled.

### Dithered icons (signature)
A Bayer dither is the site's texture: a machine faking tones with pixels that are only on or off. It is the digital counterpart of a risograph print.

- **Where:** watermarks behind live cards and category cards, through `CardWatermark`. The name bands of the home page's sheet have one too, through `SectionIcon`. Screens with nothing else on them (no projects found, not found, error) show one above the message, through `StateIcon`. `DitheredIcon` is the reusable part and `src/lib/dither.ts` holds the pattern.
- **Look:** one ink in the foreground colour with 2px cells and low density. Those are `DitheredIcon`'s defaults. Category cards and name bands are short, so their icons are smaller and denser to stay recognisable.
- **Placement:** watermarks are cropped by the card's top right corner, densest there and fading out in every direction. No area turns solid and no outline stays hard.
- **Strength:** a watermark reads as texture first and icon second, and text on top stays easy to read. A `StateIcon` has no text on it, so it is stronger, whole, and reads as the icon.
- **Motion:** on category cards the dots land in Bayer order, once, starting as the card fades in (`revealDelay`). Hovering the card prints them again, faster, as it inverts; leaving shows them all at once and dissolves the icon back to rest. While hovered, the icon loops a small movement of its own (`src/lib/ditherMotions.ts`): the eye looks around, the globe turns. The pattern stays in place and the icon moves under it, at a low frame rate. Each dot is on or off and never fades. An empty category shows its own icon, which prints and moves the same way. With reduced motion the icon is there from the start.

### Dithered hover
The site's hover is a checkerboard of `--dither` dots, the `bg-dither` utility: the Bayer pattern at 50% with 2px cells. Half of the dots are on, so it weighs about as much as solid `muted`, the colour of a selected state; in light mode `--dither` is darker than `muted` for that reason. It replaces flat hover fills everywhere. Small controls take the finer `bg-dither-dots`, the Bayer pattern at 25% with 1px dots in faint ink, because on a small rounded shape the checkerboard reads as a transparency grid: outline and ghost buttons, toggles (hover dithers, pressed is solid) and linked items such as the next project. Rows take the checkerboard through `DitherHover` (rows of the sheet, the menu's links, the project plate's facts and "Seen in" entries), which also shows on keyboard focus. Ink inversions stay as they are: the sheet's link rows and the category cards invert instead, see Link rows.

### Dithered photos
A project's nameplate carries the project's main photo in the same dither, through `DitheredPhoto`: between the name and the facts from `lg` up, fading out towards both, and as a strip under the navbar below that. The category's icon stands in while a project has no photo, in the plate's top corner.

Project cards repeat their photo the same way behind the text, through `CardPhotoAccent`: much fainter, only on the right half, strongest at the edge and fading out to the left.

The home page's hero has Carel Fabritius's "The Goldfinch" (1654) behind the introduction, through `HeroArt`. It fills the space above the category cards and stays a gutter away from them and from the hero's frame. It is barely there: the bird takes most of the dots and the wall behind it is a faint scatter. Its cells are 1px, because at 2px the painting turns blocky.

- **Look:** the foreground colour in 2px cells. In light mode the dots draw the photo's shadows and in dark mode its highlights, so it never looks like a negative. Every photo is levelled to the same average weight.
- **Placement:** on the nameplate it fades out before the title and keeps off elements marked `data-dither-clear`, following their shape. Behind the hero's introduction the dots thin out to a trace instead.
- **Motion:** the whole photo fades in once, when it loads, which is as it comes near the screen. Printing dot by dot is for icons. With reduced motion it is there at once. A photo can also let the mouse scatter its dots, which drift back to exactly where they were (`scatters`). No photo does: behind the hero's introduction it pulled the eye off the text.

## Do's and Don'ts

### Do:
- **Do** use `DitheredIcon` for any new dithered icon, coloured with a text utility.
- **Do** keep the dither still once it is drawn. It moves only when it is first revealed or while its card is hovered, and never loops on its own.
- **Do** check small muted text wherever it crosses the dither, in both themes.
- **Do** add new cards through `Card` or `DataCard` so they pick up the lighting.

### Don't:
- **Don't** put a second texture on the site: no grain, halftone, scanlines or glyph rasters.
- **Don't** use RGB splits, CRT curvature or falling code. They are digital as a costume.
- **Don't** tint the dither. It is black and white; role-coloured ink is an open idea, so ask before trying it.
- **Don't** add blur or translucency to cards for a glass look. The highlight does that job.
- **Don't** give a single card its own highlight, sheen or shadow values.
