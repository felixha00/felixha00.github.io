import { defineField, defineType } from 'sanity'
import { CATEGORIES, MENTION_KINDS, ROLES } from '../../config/taxonomy'
import { githubRepo, STARS } from '../../lib/github-repo'
import { articleBlocks, galleryImage } from './articleBlocks'
import { slugField } from './slugField'
import { stackRule } from './stackRule'
import { playableSourceRule, videoFileOptions, videoSourceFields } from './videoSource'

export const projectType = defineType({
    name: 'project',
    title: 'Project',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Title',
            type: 'string',
            validation: (rule) => rule.required(),
        }),
        slugField,
        defineField({
            name: 'hidden',
            title: 'Hide from site',
            description: 'Exclude this project from public project pages, featured lists, and carousels.',
            type: 'boolean',
            initialValue: false,
        }),
        defineField({
            name: 'for',
            title: 'For (Client / Entity)',
            description: 'Who was this project created for?',
            type: 'reference',
            to: [{ type: 'entity' }],
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'category',
            title: 'Category',
            type: 'string',
            options: {
                list: CATEGORIES.map(({ slug, title }) => ({ title, value: slug })),
                layout: 'radio'
            },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'summary',
            title: 'Summary',
            type: 'text',
            rows: 3,
        }),
        defineField({
            name: 'outcome',
            title: 'Outcome',
            description: `Optional short outcome, in title case. ${STARS} becomes the current number of stars of the GitHub repo this project links to.`,
            type: 'string',
            validation: (rule) => [
                rule.max(64),
                rule.custom((outcome, { document }) => {
                    if (!outcome?.includes(STARS)) return true
                    const links = (document?.links ?? []) as { url?: string }[]
                    const urls = [document?.url as string | undefined, ...links.map(({ url }) => url)]
                    return githubRepo(urls) ? true : `${STARS} needs a link to a GitHub repo on this project.`
                }),
            ],
        }),
        defineField({
            name: 'image',
            title: 'Main Image',
            type: 'image',
            options: {
                hotspot: true,
            },
            fields: [
                defineField({
                    name: 'alt',
                    type: 'string',
                    title: 'Alternative Text',
                }),
            ],
        }),
        defineField({
            name: 'moreImages',
            title: 'More images',
            description: 'Shown in a row beside the main image on the project page, each at its own proportions and as tall as the main image. Without any, the main image takes the full width.',
            type: 'array',
            of: [galleryImage],
            options: { layout: 'grid' },
        }),
        defineField({
            name: 'demo',
            title: 'Videos',
            description: 'The demo plays in place of the main image on the project page once somebody presses play. The main image is its cover. The other two are silent and need no demo.',
            type: 'object',
            validation: (rule) => rule.custom(playableSourceRule),
            fields: [
                ...videoSourceFields,
                defineField({
                    name: 'clip',
                    title: 'Card clip',
                    description: 'A few silent seconds that loop on the project card while it is hovered, or in view on a touch screen. See "Previews" in README.md for how to make one.',
                    type: 'file',
                    options: videoFileOptions,
                }),
                defineField({
                    name: 'preview',
                    title: 'Page preview',
                    description: 'A silent loop that plays by itself over the main image on the project page. It has to start on the same picture and have the same proportions.',
                    type: 'file',
                    options: videoFileOptions,
                }),
            ],
        }),
        defineField({
            name: 'campaign',
            title: 'Campaign page',
            description: 'The page this was sold on, such as a Kickstarter, to scroll through on the project page.',
            type: 'object',
            options: { collapsible: true, collapsed: true },
            fields: [
                defineField({
                    name: 'images',
                    title: 'Images',
                    description: 'The page from top to bottom. The images are shown without gaps between them.',
                    type: 'array',
                    of: [{ type: 'image' }],
                    options: { layout: 'grid' },
                }),
                defineField({
                    name: 'alt',
                    title: 'Alternative Text',
                    description: "What the page shows, for people who can't see it.",
                    type: 'string',
                    validation: (rule) =>
                        rule.custom((alt, { parent }) =>
                            alt || !(parent as { images?: unknown[] } | undefined)?.images?.length ? true : 'Describe the page.'
                        ),
                }),
                defineField({ name: 'url', title: 'Link to the original', type: 'url' }),
            ],
        }),
        defineField({
            name: 'mentions',
            title: 'Seen in',
            description: 'Reviews, interviews and awards by others. They show on the project page and in the home page\'s "Seen in" section.',
            type: 'array',
            of: [
                {
                    name: 'mention',
                    title: 'Mention',
                    type: 'object',
                    fields: [
                        defineField({
                            name: 'publication',
                            title: 'Publication',
                            description: 'Who wrote or made it, such as a site or a channel.',
                            type: 'string',
                            validation: (rule) => rule.required(),
                        }),
                        defineField({
                            name: 'title',
                            title: 'Title',
                            type: 'string',
                            validation: (rule) => rule.required(),
                        }),
                        defineField({
                            name: 'kind',
                            title: 'Kind',
                            type: 'string',
                            options: {
                                list: MENTION_KINDS.map(({ id, title }) => ({ title, value: id })),
                                layout: 'radio',
                                direction: 'horizontal',
                            },
                            validation: (rule) => rule.required(),
                        }),
                        defineField({
                            name: 'url',
                            title: 'URL',
                            type: 'url',
                            validation: (rule) => rule.required(),
                        }),
                    ],
                    preview: { select: { title: 'publication', subtitle: 'title' } },
                },
            ],
        }),
        defineField({
            name: 'date',
            title: 'Date',
            type: 'date',
            options: { dateFormat: 'YYYY-MM' },
        }),
        defineField({
            name: 'isCurrent',
            title: 'Current',
            description: 'Show this project as ongoing/present.',
            type: 'boolean',
            initialValue: false,
        }),
        defineField({
            name: 'url',
            title: 'Main Project URL',
            type: 'url',
        }),
        defineField({
            name: 'roles',
            title: 'My Roles',
            description: 'Which hats did you wear on this project?',
            type: 'array',
            of: [{ type: 'string' }],
            options: {
                list: ROLES.map(({ id, title }) => ({ title, value: id })),
            },
        }),
        defineField({
            name: 'stack',
            title: 'Made with',
            description:
                'What you would name when asked what you built it with: 3 to 6 names, most defining first, because cards show only the first line. Leave out hosting, small helper libraries and anything another name implies.',
            type: 'array',
            of: [{ type: 'string' }],
            options: {
                layout: 'tags',
            },
            validation: (rule) => rule.custom(stackRule).warning(),
        }),
        defineField({
            name: 'links',
            title: 'Additional Links',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        defineField({
                            name: 'label',
                            type: 'string',
                            title: 'Label (e.g. Kickstarter)'
                        }),
                        defineField({
                            name: 'url',
                            type: 'url',
                            title: 'URL'
                        }),
                    ],
                    preview: {
                        select: {
                            title: 'label',
                            subtitle: 'url'
                        }
                    }
                }
            ],
        }),
        // new field for file uploads
        defineField({
            name: 'attachments',
            title: 'Attachments / Downloads',
            description: 'Upload PDFs, ZIPs, etc. capable of generating a public URL.',
            type: 'array',
            of: [
                {
                    type: 'file',
                    options: {
                        storeOriginalFilename: true,
                    },
                    fields: [
                        defineField({
                            name: 'title',
                            title: 'Title',
                            type: 'string',
                            description: 'Text to display for the download link',
                        }),
                    ],
                },
            ],
        }),
        defineField({
            name: 'content',
            title: 'Content',
            type: 'array',
            of: articleBlocks,
        }),
        defineField({
            name: 'readmeUrl',
            title: 'README URL (GitHub, etc.)',
            description: 'Paste the link to the raw file or blob.',
            type: 'url',
        }),
    ],
    preview: {
        select: {
            title: 'title',
            subtitle: 'summary',
            hidden: 'hidden',
            media: 'image',
        },
        prepare({ title, subtitle, hidden, media }) {
            return {
                title,
                subtitle: hidden ? `Hidden from site${subtitle ? ` - ${subtitle}` : ''}` : subtitle,
                media,
            }
        },
    },
})
