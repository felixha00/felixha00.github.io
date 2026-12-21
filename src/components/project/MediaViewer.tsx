"use client";

import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { PlayIcon, XIcon } from "@phosphor-icons/react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Carousel,
    type CarouselApi,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import { PreviewVideo } from "./PreviewVideo";
import { VideoPlayer } from "./VideoPlayer";

interface ViewerImage {
    label: string;
    view: ReactNode;
    thumbnail: ReactNode;
}

/**
 * Shows one image at a time, to swipe, step through or pick from thumbnails. On the first one plays the project's
 * silent preview, and its demo once asked for. Everything is shown in the first image's frame, so the page below
 * never moves.
 */
export function MediaViewer({
    images,
    video,
    previewUrl,
}: {
    images: ViewerImage[];
    video: ComponentProps<typeof VideoPlayer> | null;
    previewUrl?: string | null;
}) {
    const [api, setApi] = useState<CarouselApi>();
    const [shown, setShown] = useState(0);
    const [demoOpen, setDemoOpen] = useState(false);
    const reducedMotion = useReducedMotion();
    const strip = useRef<HTMLUListElement>(null);
    // Closing the demo takes its button away, so the focus goes back to the one that opened it.
    const demoClosed = useRef(false);
    const several = images.length > 1;

    useEffect(() => {
        if (!api) return;
        const onSelect = () => {
            setShown(api.selectedScrollSnap());
            setDemoOpen(false);
            // Keeps the thumbnail in view. Not scrollIntoView, which can move the page as well.
            const thumbnail = strip.current?.children[api.selectedScrollSnap()] as HTMLElement | undefined;
            if (!strip.current || !thumbnail) return;
            strip.current.scrollTo({
                left: thumbnail.offsetLeft - (strip.current.clientWidth - thumbnail.clientWidth) / 2,
                behavior: reducedMotion ? "instant" : "smooth",
            });
        };
        api.on("select", onSelect);
        return () => {
            api.off("select", onSelect);
        };
    }, [api, reducedMotion]);

    const show = (index: number) => {
        // Going to the image that is already shown selects nothing, but still closes the demo over it.
        setDemoOpen(false);
        api?.scrollTo(index, reducedMotion);
    };

    // Replaces the carousel's own handler, which would also take the arrow keys that seek in a video.
    const onKeyDownCapture = (event: KeyboardEvent) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step || !several || event.target instanceof HTMLMediaElement) return;
        // Shortcuts of the browser, such as going back.
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        const next = (shown + step + images.length) % images.length;
        // What is on the image can't keep the focus once the image is gone, and the keys would stop working.
        if ((event.target as Element).closest("[data-slot=carousel-item]")) {
            strip.current?.children[next].querySelector("button")?.focus({ preventScroll: true });
        }
        show(next);
    };

    return (
        <Carousel
            setApi={setApi}
            opts={{ loop: true, duration: reducedMotion ? 0 : 25, watchDrag: several }}
            role={several ? "region" : undefined}
            aria-roledescription={several ? "carousel" : undefined}
            aria-label={several ? "Images" : undefined}
            onKeyDownCapture={onKeyDownCapture}
            className="gap-cluster"
        >
            <Card className="relative py-0">
                <CarouselContent>
                    {images.map(({ label, view }, index) => (
                        <CarouselItem
                            key={index}
                            aria-label={label}
                            // Off screen, so the keyboard shouldn't reach what is on it.
                            inert={index !== shown || demoOpen}
                        >
                            <div className="relative h-full">
                                {/* Only the first image sets the height, and the others fit into it. */}
                                <div className={cn(index > 0 && "absolute inset-0")}>{view}</div>
                                {index === 0 && previewUrl && !demoOpen && <PreviewVideo src={previewUrl} />}
                                {index === 0 && video && !demoOpen && (
                                    // The whole image can be pressed; only the label looks like a button.
                                    <button
                                        ref={(button) => {
                                            if (button && demoClosed.current) button.focus({ preventScroll: true });
                                            demoClosed.current = false;
                                        }}
                                        type="button"
                                        onClick={() => setDemoOpen(true)}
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
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                {demoOpen && video && (
                    <>
                        <VideoPlayer {...video} autoPlay className="absolute inset-0 size-full bg-muted" />
                        <Button
                            variant="secondary"
                            size="icon"
                            className="absolute top-section right-section"
                            aria-label="Close demo"
                            onClick={() => {
                                demoClosed.current = true;
                                setDemoOpen(false);
                            }}
                        >
                            <XIcon />
                        </Button>
                    </>
                )}
            </Card>
            {several && (
                <div className="flex items-center justify-between gap-section">
                    {/* One row at any width. The padding leaves room for the rings, which it would cut off. */}
                    <ul
                        ref={strip}
                        className="relative -m-compact no-scrollbar flex min-w-0 gap-cluster overflow-x-auto p-compact"
                        aria-label="Pick an image"
                    >
                        {images.map(({ label, thumbnail }, index) => (
                            <li key={index} className="shrink-0">
                                <button
                                    type="button"
                                    aria-pressed={index === shown}
                                    aria-label={label}
                                    onClick={() => show(index)}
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
                    <div className="flex shrink-0 items-center gap-cluster">
                        <span
                            aria-live="polite"
                            className="font-mono text-xs text-muted-foreground tabular-nums"
                        >
                            {shown + 1} / {images.length}
                        </span>
                        <CarouselPrevious aria-label="Previous image" className="static translate-y-0 rounded-lg" size="icon" />
                        <CarouselNext aria-label="Next image" className="static translate-y-0 rounded-lg" size="icon" />
                    </div>
                </div>
            )}
        </Carousel>
    );
}
