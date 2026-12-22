"use client";

import { type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PlayIcon, XIcon } from "@phosphor-icons/react";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { WorkCard } from "./WorkCard";

interface ViewerImage {
    label: string;
    /** Width over height. Without it the image gets a frame of the first one's proportions. */
    aspectRatio?: number;
    view: ReactNode;
    thumbnail: ReactNode;
}

/**
 * How many slides, counted from the given one, are in view whole. The stylesheet sizes them, so this is read from
 * the layout.
 */
function useSlidesInView(api: CarouselApi, first: number) {
    const subscribe = useCallback(
        (onChange: () => void) => {
            api?.on("reInit", onChange);
            return () => {
                api?.off("reInit", onChange);
            };
        },
        [api]
    );
    return useSyncExternalStore(
        subscribe,
        () => {
            // The slides' own row, which is wider than the frame by the gap that the first slide's padding takes.
            const row = api?.containerNode().getBoundingClientRect().width;
            if (!api || !row) return 1;
            const widths = api.slideNodes().map((slide) => slide.getBoundingClientRect().width);
            // Half a pixel, for widths that are rounded.
            let room = row + 0.5;
            let count = 0;
            while (count < widths.length && widths[(first + count) % widths.length] <= room) {
                room -= widths[(first + count) % widths.length];
                count += 1;
            }
            return Math.max(count, 1);
        },
        () => 1
    );
}

/**
 * Shows a single image over the full width, and several in a row, to swipe, step through or pick from thumbnails.
 * The first one takes half the row where the column is wide enough for two, and all of it elsewhere. On it plays
 * the project's silent preview. Its demo takes the full width once asked for. The first image sets the height of
 * the row, so stepping through never moves the page below, and each of the others is as wide as its own
 * proportions make it at that height. One that would be wider than the first is shown whole in a frame of the
 * first one's size instead, so it never takes more room than the first.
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
    const wholeInView = useSlidesInView(api, shown);
    const operable = images.length > wholeInView;
    const inView = Array.from({ length: wholeInView }, (_, offset) => (shown + offset) % images.length);
    const coverRatio = images[0].aspectRatio;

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
        if (!step || !operable || event.target instanceof HTMLMediaElement) return;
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
            opts={{ align: "start", loop: true, duration: reducedMotion ? 0 : 25, watchDrag: operable }}
            role={several ? "region" : undefined}
            aria-roledescription={several ? "carousel" : undefined}
            aria-label={several ? "Images" : undefined}
            onKeyDownCapture={onKeyDownCapture}
            className="@container gap-cluster max-lg:gap-gutter"
        >
            <WorkCard className="relative py-0">
                <CarouselContent className="-ml-compact">
                    {images.map(({ label, aspectRatio, view }, index) => (
                        <CarouselItem
                            key={index}
                            aria-label={label}
                            // Off screen or cut off, so the keyboard shouldn't reach what is on it.
                            inert={!inView.includes(index) || demoOpen}
                            // The first image's slot, narrowed to this image's proportions. The gap is padding
                            // inside the slide, so it is left out of the scaling.
                            style={
                                {
                                    "--fit": aspectRatio && coverRatio ? Math.min(aspectRatio / coverRatio, 1) : 1,
                                } as CSSProperties
                            }
                            className={cn(
                                "basis-[calc((var(--slot)-var(--spacing-compact))*var(--fit)+var(--spacing-compact))] pl-compact [--slot:100%]",
                                several && !demoOpen && "@3xl:[--slot:50%]"
                            )}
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
                                        onClick={() => {
                                            // The cover may be the second one in view, and the demo plays in its place.
                                            show(0);
                                            setDemoOpen(true);
                                        }}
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
            </WorkCard>
            {several && (
                <div
                    className={cn(
                        // Where the card above is a band, this row has the gutter on all four sides, between that band
                        // and the next one.
                        "flex items-center justify-between gap-cluster max-lg:px-gutter max-lg:pb-gutter",
                        // Two that are both in view leave nothing to operate, and the second is never wider than the
                        // first. In CSS, so it holds from the first paint.
                        images.length === 2 && "@3xl:hidden"
                    )}
                >
                    {/*
                        One row at any width. It cuts thumbnails off at its own edges, which are in line with the
                        page's on the left and a gap from the arrows on the right, so their rings are drawn inside
                        them, where it can't cut those off.
                    */}
                    <ul
                        ref={strip}
                        className="relative no-scrollbar flex min-w-0 gap-cluster overflow-x-auto"
                        aria-label="Pick an image"
                    >
                        {images.map(({ label, thumbnail }, index) => (
                            <li key={index} className="shrink-0">
                                <button
                                    type="button"
                                    aria-pressed={inView.includes(index)}
                                    aria-label={label}
                                    onClick={() => show(index)}
                                    className="relative block overflow-hidden rounded-md opacity-60 outline-none transition-opacity after:pointer-events-none after:absolute after:inset-0 after:rounded-md after:ring-1 after:ring-border after:ring-inset hover:opacity-100 focus-visible:after:ring-3 focus-visible:after:ring-ring aria-pressed:opacity-100 aria-pressed:not-focus-visible:after:ring-2 aria-pressed:not-focus-visible:after:ring-foreground"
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
                    {/*
                        The arrows are squares of the thumbnails' height, which ProjectMedia.tsx sets. A fixed size,
                        because one taken from the row's height makes them wider than the room they were given. The
                        marked thumbnails show the place, so it is only read out.
                    */}
                    <div className="flex shrink-0 gap-cluster">
                        <span aria-live="polite" className="sr-only">
                            {inView.map((index) => index + 1).join(", ")} of {images.length}
                        </span>
                        <CarouselPrevious aria-label="Previous image" className="static size-14 translate-y-0 rounded-md" />
                        <CarouselNext aria-label="Next image" className="static size-14 translate-y-0 rounded-md" />
                    </div>
                </div>
            )}
        </Carousel>
    );
}
