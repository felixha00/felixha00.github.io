import {
    ChartBarIcon,
    CodeBlockIcon,
    ImageIcon,
    ImagesIcon,
    PlayIcon,
    QuotesIcon,
    SquareSplitHorizontalIcon,
} from "@phosphor-icons/react";
import { defineArrayMember, defineField } from "sanity";

const altField = defineField({
    name: "alt",
    title: "Alternative Text",
    description: "What the image shows, for people who can't see it.",
    type: "string",
    validation: (rule) => rule.required(),
});

const captionField = defineField({ name: "caption", title: "Caption", type: "string" });

const widthField = defineField({
    name: "width",
    title: "Width",
    type: "string",
    options: {
        list: [
            { title: "Text column", value: "column" },
            { title: "Edge to edge", value: "full" },
        ],
        layout: "radio",
        direction: "horizontal",
    },
    initialValue: "column",
});

const figure = defineArrayMember({
    name: "figure",
    title: "Image",
    type: "image",
    icon: ImageIcon,
    options: { hotspot: true },
    fields: [altField, captionField, widthField],
    preview: {
        select: { media: "asset", caption: "caption", alt: "alt" },
        prepare: ({ media, caption, alt }) => ({ title: caption || alt || "Image", media }),
    },
});

const gallery = defineArrayMember({
    name: "gallery",
    title: "Gallery",
    type: "object",
    icon: ImagesIcon,
    fields: [
        defineField({
            name: "images",
            title: "Images",
            type: "array",
            of: [
                defineArrayMember({
                    name: "galleryImage",
                    title: "Image",
                    type: "image",
                    options: { hotspot: true },
                    fields: [altField],
                }),
            ],
            options: { layout: "grid" },
            validation: (rule) => rule.required().min(2),
        }),
        captionField,
    ],
    preview: {
        select: { images: "images", caption: "caption", media: "images.0" },
        prepare: ({ images, caption, media }) => ({
            title: caption || "Gallery",
            subtitle: `${images?.length ?? 0} images`,
            media,
        }),
    },
});

const beforeAfter = defineArrayMember({
    name: "beforeAfter",
    title: "Before / After",
    type: "object",
    icon: SquareSplitHorizontalIcon,
    description: "Two images of the same size with a slider between them.",
    fields: [
        defineField({
            name: "before",
            title: "Before",
            type: "image",
            fields: [altField],
            validation: (rule) => rule.required().assetRequired(),
        }),
        defineField({
            name: "after",
            title: "After",
            type: "image",
            fields: [altField],
            validation: (rule) => rule.required().assetRequired(),
        }),
        captionField,
    ],
    preview: {
        select: { caption: "caption", media: "after" },
        prepare: ({ caption, media }) => ({ title: caption || "Before / After", media }),
    },
});

const pullQuote = defineArrayMember({
    name: "pullQuote",
    title: "Pull Quote",
    type: "object",
    icon: QuotesIcon,
    fields: [
        defineField({
            name: "text",
            title: "Text",
            type: "text",
            rows: 3,
            validation: (rule) => rule.required(),
        }),
        defineField({ name: "attribution", title: "Attribution", type: "string" }),
    ],
    preview: { select: { title: "text", subtitle: "attribution" } },
});

const stats = defineArrayMember({
    name: "stats",
    title: "Big Stats",
    type: "object",
    icon: ChartBarIcon,
    fields: [
        defineField({
            name: "items",
            title: "Stats",
            type: "array",
            of: [
                defineArrayMember({
                    name: "stat",
                    title: "Stat",
                    type: "object",
                    fields: [
                        defineField({
                            name: "value",
                            title: "Value (e.g. 5,600+)",
                            type: "string",
                            validation: (rule) => rule.required().max(12),
                        }),
                        defineField({
                            name: "label",
                            title: "Label (e.g. units sold)",
                            type: "string",
                            validation: (rule) => rule.required(),
                        }),
                    ],
                    preview: { select: { title: "value", subtitle: "label" } },
                }),
            ],
            validation: (rule) => rule.required().min(1).max(4),
        }),
    ],
    preview: {
        select: { value: "items.0.value", label: "items.0.label" },
        prepare: ({ value, label }) => ({
            title: [value, label].filter(Boolean).join(" ") || "Big Stats",
        }),
    },
});

const codeSnippet = defineArrayMember({
    name: "codeSnippet",
    title: "Code",
    type: "object",
    icon: CodeBlockIcon,
    fields: [
        defineField({ name: "filename", title: "File name", type: "string" }),
        defineField({
            name: "code",
            title: "Code",
            type: "text",
            rows: 12,
            validation: (rule) => rule.required(),
        }),
    ],
    preview: {
        select: { filename: "filename", code: "code" },
        prepare: ({ filename, code }) => ({ title: filename || "Code", subtitle: code }),
    },
});

const video = defineArrayMember({
    name: "video",
    title: "Video",
    type: "object",
    icon: PlayIcon,
    fields: [
        defineField({
            name: "url",
            title: "YouTube or Vimeo URL",
            type: "url",
        }),
        defineField({
            name: "file",
            title: "Or a video file",
            type: "file",
            options: { accept: "video/mp4,video/webm" },
        }),
        captionField,
        widthField,
    ],
    validation: (rule) =>
        rule.custom((value) =>
            value?.url || value?.file ? true : "Add a URL or a video file."
        ),
    preview: {
        select: { caption: "caption", url: "url" },
        prepare: ({ caption, url }) => ({ title: caption || "Video", subtitle: url }),
    },
});

/** Everything a project write-up can hold. `ArticleBlocks.tsx` renders one component per type. */
export const projectBlocks = [
    defineArrayMember({ type: "block" }),
    figure,
    gallery,
    beforeAfter,
    pullQuote,
    stats,
    codeSnippet,
    video,
];
