import { defineField } from "sanity";

export const videoFileOptions = { accept: "video/mp4,video/webm" };

/** Where a video comes from: a player's page or a file. `videoSourceRule` asks for one of the two. */
export const videoSourceFields = [
    defineField({
        name: "url",
        title: "YouTube or Vimeo URL",
        type: "url",
    }),
    defineField({
        name: "file",
        title: "Or a video file",
        type: "file",
        options: videoFileOptions,
    }),
];

export const videoSourceRule = (value: { url?: unknown; file?: unknown } | undefined) =>
    value?.url || value?.file ? true : "Add a URL or a video file.";
