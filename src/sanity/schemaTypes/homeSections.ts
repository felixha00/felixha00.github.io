import {
    BriefcaseIcon,
    ChartBarIcon,
    LinkIcon,
    NewspaperIcon,
    SquaresFourIcon,
    TextAlignLeftIcon,
} from "@phosphor-icons/react";
import { defineArrayMember, defineField } from "sanity";
import { stat } from "./articleBlocks";

const titleField = defineField({
    name: "title",
    title: "Title",
    type: "string",
    validation: (rule) => rule.required(),
});

const link = defineArrayMember({
    name: "link",
    title: "Link",
    type: "object",
    fields: [
        defineField({
            name: "label",
            title: "Label",
            type: "string",
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: "url",
            title: "URL",
            description: "A full address, or a path on this site such as /projects/keybin.",
            type: "url",
            validation: (rule) =>
                rule.required().uri({ allowRelative: true, scheme: ["http", "https", "mailto"] }),
        }),
    ],
    preview: { select: { title: "label", subtitle: "url" } },
});

const text = defineArrayMember({
    name: "textSection",
    title: "Text",
    type: "object",
    icon: TextAlignLeftIcon,
    fields: [
        titleField,
        defineField({
            name: "body",
            title: "Text",
            type: "markdown",
            validation: (rule) => rule.required(),
        }),
    ],
    preview: { select: { title: "title", subtitle: "body" } },
});

const figures = defineArrayMember({
    name: "figuresSection",
    title: "Figures",
    type: "object",
    icon: ChartBarIcon,
    fields: [
        titleField,
        defineField({
            name: "groups",
            title: "Projects",
            description: "Figures that belong to the same project go together. The first project is the headline and gets the largest figure.",
            type: "array",
            of: [
                defineArrayMember({
                    name: "figureGroup",
                    title: "Project",
                    type: "object",
                    fields: [
                        titleField,
                        defineField({ name: "detail", title: "Detail", type: "text", rows: 2 }),
                        defineField({
                            name: "figures",
                            title: "Figures",
                            description: "The first one leads and the others are shown smaller.",
                            type: "array",
                            of: [stat],
                            validation: (rule) => rule.required().min(1),
                        }),
                        defineField({
                            name: "links",
                            title: "Sources",
                            type: "array",
                            of: [link],
                        }),
                    ],
                    preview: { select: { title: "title", subtitle: "detail" } },
                }),
            ],
            validation: (rule) => rule.required().min(1),
        }),
    ],
    preview: { select: { title: "title" } },
});

const timeline = defineArrayMember({
    name: "timelineSection",
    title: "Timeline",
    type: "object",
    icon: BriefcaseIcon,
    fields: [
        titleField,
        defineField({
            name: "entries",
            title: "Entries",
            description:
                "Entries at the same company that follow each other form one group. With the same role too, they share a row, as periods with a gap between them.",
            type: "array",
            of: [defineArrayMember({ type: "reference", to: [{ type: "experience" }] })],
            validation: (rule) => rule.required().min(1).unique(),
        }),
    ],
    preview: { select: { title: "title" } },
});

const projects = defineArrayMember({
    name: "projectsSection",
    title: "Projects",
    type: "object",
    icon: SquaresFourIcon,
    fields: [
        titleField,
        defineField({
            name: "projects",
            title: "Projects",
            description: "Shown two in a row.",
            type: "array",
            of: [defineArrayMember({ type: "reference", to: [{ type: "project" }] })],
            validation: (rule) => rule.required().min(1).unique(),
        }),
    ],
    preview: { select: { title: "title" } },
});

// NOTE: keeps the `link` type name so existing links stay valid; only this section's links get the flag,
// because a figure's sources are never Felix's own accounts.
const ownedLink = defineArrayMember({
    ...link,
    fields: [
        ...link.fields,
        defineField({
            name: "isProfile",
            title: "One of my profiles",
            description: "On for my own accounts, such as GitHub or LinkedIn. Search engines and AI answers use these to tell that the accounts and this site are the same person. Off for products and stores.",
            type: "boolean",
            initialValue: false,
        }),
    ],
});

const links = defineArrayMember({
    name: "linksSection",
    title: "Links",
    type: "object",
    icon: LinkIcon,
    fields: [
        titleField,
        defineField({
            name: "links",
            title: "Links",
            type: "array",
            of: [ownedLink],
            validation: (rule) => rule.required().min(1),
        }),
    ],
    preview: { select: { title: "title" } },
});

const mentions = defineArrayMember({
    name: "mentionsSection",
    title: "Seen in",
    description: "Every \"Seen in\" entry of the visible projects, newest project first. Add entries on the projects.",
    type: "object",
    icon: NewspaperIcon,
    fields: [titleField],
    initialValue: { title: "Seen in" },
    preview: { select: { title: "title" } },
});

/** Everything the home page can show below the hero. `HomeSections.tsx` renders one component per type. */
export const homeSections = [text, figures, timeline, projects, mentions, links];
