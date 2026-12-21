import { focusOnMount } from "@/lib/focus-on-mount";
import { cn } from "@/lib/utils";
import { getVideoEmbedUrl } from "@/lib/video-embed";

type VideoSource = { url?: string | null; fileUrl?: string | null };

/** Whether the site can play it, and not only link to it. */
export const canPlay = ({ url, fileUrl }: VideoSource) => Boolean(fileUrl || (url && getVideoEmbedUrl(url)));

/**
 * A video file, or the player of a YouTube or Vimeo link. Renders nothing for other links, see `canPlay`.
 * `autoPlay` is for a video the visitor just asked for: it starts at once and takes the keyboard focus.
 */
export function VideoPlayer({
    url,
    fileUrl,
    title,
    autoPlay = false,
    className,
}: VideoSource & { title: string; autoPlay?: boolean; className?: string }) {
    const ref = autoPlay ? focusOnMount : undefined;

    if (fileUrl) {
        return (
            <video
                ref={ref}
                src={fileUrl}
                aria-label={title}
                controls
                playsInline
                autoPlay={autoPlay}
                preload="metadata"
                className={className}
            />
        );
    }

    const embedUrl = url && getVideoEmbedUrl(url, { autoplay: autoPlay });
    if (!embedUrl) return null;
    return (
        <iframe
            ref={ref}
            src={embedUrl}
            title={title}
            loading={autoPlay ? "eager" : "lazy"}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            className={cn("aspect-video bg-muted", className)}
        />
    );
}
