---
version: 1
slug: "src-app-app-projects-slug-page-tsx"
primary_target: "src/app/(app)/projects/[slug]/page.tsx"
related_targets: []
---

# Project page

Mode: Experience. Scope: `/projects/[slug]`, its Sanity blocks, and the navbar and fades while that page is open.
Audience: employers and clients deciding quickly whether the work is real and what Felix did.
Proof: project image, outcome, roles, client, stack, links. Never placeholder prose; empty fields disappear.

## Direction contract

- **THESIS:** A card-coloured nameplate stays fixed to the work, like the plate on a piece of equipment. Refuses the centred article column with a hero image.
- **OWN-WORLD:** One card surface shared by the nameplate and the ruler rail, with the project photo as a one-bit Bayer dither. Project images carry the colour. Built from the shadcn components.
- **STORY:** What it is, whether it worked, what Felix did, where to inspect it, then the next project.
- **FIRST VIEWPORT:** Nameplate left, 40% of the window up to 40rem: back button, display title, summary and badges at the top; the photo's dither in the height left over; outcome and role as ruled rows, link buttons and the next project at the foot. Right, the rest: image in a padded card, or two side by side when there are more, the remaining facts under it as one ruled spec plate. Below `lg`, one column: a short nameplate (title, summary, badges, links), then image and all the facts as bands across the page.
- **FORM:** Split view with a sticky plate and document scroll. seed: none (pinned): "a bold split view for it, something inspired but not exactly like that"; a side panel in the card colour.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
