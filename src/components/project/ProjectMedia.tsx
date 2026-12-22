import Image from "next/image";
import type { Project } from "@/sanity/lib/content";
import { urlFor } from "@/sanity/lib/image";
import { imageSize } from "@/sanity/lib/image-size";
import { MediaViewer } from "./MediaViewer";
import { PAIR_SIZES, SanityImage, WORK_SIZES } from "./SanityImage";
import { canPlay, VideoPlayer } from "./VideoPlayer";
import { WorkCard } from "./WorkCard";

const THUMBNAIL = { width: 96, height: 56 };

/**
 * The project's main image, with its preview, demo and other images when it has any. The preview and the demo play
 * in place of the main image, which is their cover.
 */
export function ProjectMedia({
    project: { title, image, imagePreview, demo, moreImages },
}: {
    project: Pick<Project, "title" | "image" | "imagePreview" | "demo" | "moreImages">;
}) {
    const video = demo && canPlay(demo) ? { ...demo, title: `Demo of ${title ?? "the project"}` } : null;

    // Without a cover there is nothing to size the viewer's frame by.
    if (!image?.asset) {
        return video && (
            <WorkCard className="py-0">
                <VideoPlayer {...video} className="aspect-video w-full bg-muted" />
            </WorkCard>
        );
    }

    const others = moreImages?.filter(({ asset }) => asset) ?? [];
    const sizes = others.length > 0 ? PAIR_SIZES : WORK_SIZES;
    const cover = (
        <SanityImage
            image={image}
            alt={title ?? undefined}
            preload
            fetchPriority="high"
            placeholder={imagePreview ? "blur" : "empty"}
            blurDataURL={imagePreview ?? undefined}
            sizes={sizes}
            className="max-h-dvh w-full bg-muted object-contain"
        />
    );
    if (!video && !demo?.previewUrl && others.length === 0) return <WorkCard className="py-0">{cover}</WorkCard>;

    return (
        <MediaViewer
            video={video}
            previewUrl={demo?.previewUrl}
            images={[image, ...others].map((item, index) => {
                const size = imageSize(item);
                return {
                    label: item.alt || `Image ${index + 1} of ${others.length + 1}`,
                    aspectRatio: size ? size.width / size.height : undefined,
                    view: index === 0 ? cover : (
                        <SanityImage image={item} sizes={sizes} className="size-full bg-muted object-contain" />
                    ),
                    thumbnail: (
                        <Image
                            src={urlFor(item).width(THUMBNAIL.width * 2).height(THUMBNAIL.height * 2).url()}
                            alt=""
                            {...THUMBNAIL}
                        />
                    ),
                };
            })}
        />
    );
}
