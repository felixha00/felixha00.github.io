"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { PlayIcon } from "@phosphor-icons/react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { VideoPlayer } from "./VideoPlayer";

interface ViewerImage {
    label: string;
    view: ReactNode;
    thumbnail: ReactNode;
}

/**
 * Shows one image at a time, picked from thumbnails, or the video that the first image is the cover of.
 * Everything is shown in the first image's frame, so the page below never moves.
 */
export function MediaViewer({
    images,
    video,
}: {
    images: ViewerImage[];
    video: ComponentProps<typeof VideoPlayer> | null;
}) {
    const [shown, setShown] = useState<number | "video">(0);
    const [cover] = images;

    return (
        <div className="flex flex-col gap-cluster">
            <Card className="relative py-0">
                <div className={cn(shown !== 0 && "invisible")}>{cover.view}</div>
                {shown === "video" ? (
                    video && <VideoPlayer {...video} autoPlay className="absolute inset-0 size-full bg-muted" />
                ) : shown > 0 ? (
                    <div key={shown} className="absolute inset-0">{images[shown].view}</div>
                ) : video && (
                    // The whole image can be pressed; only the label looks like a button.
                    <button
                        type="button"
                        onClick={() => setShown("video")}
                        className="group/play absolute inset-0 flex cursor-pointer items-end rounded-xl p-section outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
                    >
                        <span
                            data-variant="default"
                            className={cn(buttonVariants({ size: "lg" }), "group-active/play:translate-y-px")}
                        >
                            <PlayIcon weight="fill" data-icon="inline-start" />
                            Play demo
                        </span>
                    </button>
                )}
            </Card>
            {images.length > 1 && (
                <ul className="flex flex-wrap gap-cluster" aria-label="Images">
                    {images.map(({ label, thumbnail }, index) => (
                        <li key={index}>
                            <button
                                type="button"
                                aria-pressed={index === (shown === "video" ? 0 : shown)}
                                aria-label={label}
                                onClick={() => setShown(index)}
                                className="relative block overflow-hidden rounded-md opacity-60 ring-1 ring-border outline-none transition-opacity hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring aria-pressed:opacity-100 aria-pressed:not-focus-visible:ring-2 aria-pressed:not-focus-visible:ring-foreground"
                            >
                                {thumbnail}
                                {index === 0 && video && (
                                    <span className="absolute inset-0 flex items-center justify-center">
                                        <span className="rounded-full bg-background p-inline text-foreground">
                                            <PlayIcon weight="fill" className="size-3" />
                                        </span>
                                    </span>
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
