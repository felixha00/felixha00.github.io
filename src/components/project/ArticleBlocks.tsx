import { PortableText, type PortableTextTypeComponentProps } from "@portabletext/react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSectionList } from "@/lib/article-sections";
import { getVideoEmbedUrl } from "@/lib/video-embed";
import { imageSize } from "@/sanity/lib/image-size";
import type { PROJECT_QUERY_RESULT } from "../../../sanity.types";
import { BeforeAfter } from "./BeforeAfter";
import { SanityImage, WORK_SIZES } from "./SanityImage";

type Content = NonNullable<NonNullable<PROJECT_QUERY_RESULT>["content"]>;
type Block = Content[number];
type TextBlock = Extract<Block, { _type: "block" }>;
type BlockProps<Type extends Block["_type"]> = PortableTextTypeComponentProps<
    Extract<Block, { _type: Type }>
>;

const COLUMN_SIZES = "(min-width: 768px) 40rem, 100vw";

type MediaWidth = "column" | "full";

const mediaClass = (width?: MediaWidth) => (width === "full" ? "w-full" : "w-full rounded-lg");

/** Frame of every media block. `full` runs to both edges of the column; the caption stays inset. */
function Media({
    width = "column",
    caption,
    children,
}: {
    width?: MediaWidth;
    caption?: string;
    children: ReactNode;
}) {
    return (
        <figure data-width={width} className="not-prose group/media my-columns-wide">
            {children}
            {caption && (
                <figcaption className="mt-stack text-sm text-muted-foreground group-data-[width=full]/media:mx-(--article-inset)">
                    {caption}
                </figcaption>
            )}
        </figure>
    );
}

function Figure({ value }: BlockProps<"figure">) {
    return (
        <Media width={value.width} caption={value.caption}>
            <SanityImage
                image={value}
                sizes={value.width === "full" ? WORK_SIZES : COLUMN_SIZES}
                className={mediaClass(value.width)}
            />
        </Media>
    );
}

function Gallery({ value }: BlockProps<"gallery">) {
    return (
        <Media width="full" caption={value.caption}>
            {/* Each image grows with its proportions, so a row fills the width at one height, uncropped. */}
            <div className="flex flex-wrap gap-compact">
                {value.images?.map((image) => {
                    const size = imageSize(image);
                    if (!size) return null;
                    const ratio = size.width / size.height;
                    return (
                        <div
                            key={image._key}
                            className="min-w-0"
                            // Scaled up, because grow factors that add up to less than 1 leave a gap.
                            style={{ flex: `${ratio * 100} 1 ${ratio * 12}rem` }}
                        >
                            <SanityImage
                                image={image}
                                sizes="(min-width: 1024px) 30vw, 100vw"
                                className="w-full"
                            />
                        </div>
                    );
                })}
            </div>
        </Media>
    );
}

function Comparison({ value }: BlockProps<"beforeAfter">) {
    const { before, after, caption } = value;
    if (!before || !after) return null;
    return (
        <Media caption={caption}>
            <BeforeAfter
                before={<SanityImage image={before} sizes={COLUMN_SIZES} />}
                after={<SanityImage image={after} sizes={COLUMN_SIZES} className="w-full" />}
            />
        </Media>
    );
}

function PullQuote({ value }: BlockProps<"pullQuote">) {
    if (!value.text) return null;
    return (
        <figure
            data-width="full"
            className="not-prose my-columns-wide bg-muted px-(--article-inset) py-page-end"
        >
            <blockquote className="max-w-2xl font-display text-3xl leading-tight text-balance md:text-4xl">
                {value.text}
            </blockquote>
            {value.attribution && (
                <figcaption className="mt-section text-sm">{value.attribution}</figcaption>
            )}
        </figure>
    );
}

function Stats({ value }: BlockProps<"stats">) {
    return (
        <dl className="not-prose my-columns-wide grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-section">
            {value.items?.map((item) => (
                <Card key={item._key}>
                    <CardContent className="flex flex-1 flex-col-reverse justify-end gap-cluster">
                        <dt className="text-sm text-muted-foreground">{item.label}</dt>
                        <dd className="font-display text-4xl leading-none wrap-anywhere tabular-nums">
                            {item.value}
                        </dd>
                    </CardContent>
                </Card>
            ))}
        </dl>
    );
}

function CodeSnippet({ value }: BlockProps<"codeSnippet">) {
    if (!value.code) return null;
    return (
        <Card className="not-prose my-columns-wide gap-0 py-0 font-mono">
            {value.filename && (
                <CardHeader className="border-b border-border py-stack">
                    <CardTitle className="font-mono text-xs text-muted-foreground">{value.filename}</CardTitle>
                </CardHeader>
            )}
            {/* Focusable, so long lines can be scrolled with the keyboard. */}
            <pre
                tabIndex={0}
                className="overflow-x-auto p-card text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
            >
                <code>{value.code}</code>
            </pre>
        </Card>
    );
}

function Video({ value }: BlockProps<"video">) {
    const { fileUrl, url, caption, width } = value;
    const embedUrl = url ? getVideoEmbedUrl(url) : null;

    if (!fileUrl && !embedUrl) {
        if (!url) return null;
        return (
            <p>
                <a href={url} target="_blank" rel="noopener noreferrer">
                    {caption || "Watch the video"}
                    <ArrowUpRightIcon className="ml-nudge inline" />
                </a>
            </p>
        );
    }

    return (
        <Media width={width} caption={caption}>
            {fileUrl ? (
                <video
                    src={fileUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className={mediaClass(width)}
                />
            ) : (
                <iframe
                    src={embedUrl ?? undefined}
                    title={caption || "Video"}
                    loading="lazy"
                    allow="fullscreen; picture-in-picture; encrypted-media"
                    className={`aspect-video bg-muted ${mediaClass(width)}`}
                />
            )}
        </Media>
    );
}

const blockTypes = {
    figure: Figure,
    gallery: Gallery,
    beforeAfter: Comparison,
    pullQuote: PullQuote,
    stats: Stats,
    codeSnippet: CodeSnippet,
    video: Video,
};

const plainText = (block: TextBlock) =>
    block.children?.map((span) => span.text ?? "").join("") ?? "";

// Empty paragraphs and stray punctuation left in the editor don't count as writing.
const hasSubstance = (block: Block) =>
    block._type !== "block" || /[\p{L}\p{N}]/u.test(plainText(block));

// The page title is the only h1, so both top levels of the editor become sections.
const isSectionHeading = (block: Block): block is TextBlock =>
    block._type === "block" && (block.style === "h1" || block.style === "h2");

/** Renders a project's Sanity content with its section list. Null when nothing has been written. */
export function renderWriteup(content: Content | null) {
    const blocks = content?.filter(hasSubstance) ?? [];
    if (blocks.length === 0) return null;

    const { sections, add } = createSectionList();
    const anchors = new Map(
        blocks.filter(isSectionHeading).map((block) => [block._key, add(plainText(block))])
    );
    const heading = ({ children, value }: { children?: ReactNode; value: { _key?: string } }) => (
        <h2 id={anchors.get(value._key ?? "")}>{children}</h2>
    );

    return {
        sections,
        node: (
            <PortableText
                value={blocks}
                components={{ types: blockTypes, block: { h1: heading, h2: heading } }}
            />
        ),
    };
}
