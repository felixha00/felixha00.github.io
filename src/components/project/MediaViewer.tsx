"use client";

import { type ComponentProps, type KeyboardEvent, type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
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
    view: ReactNode;
    thumbnail: ReactNode;
}

/** How many slides fit beside each other. The stylesheet decides, so this is read from the layout. */
function useSlidesPerView(api: CarouselApi) {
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
            const slide = api?.slideNodes()[0];
            return api && slide?.offsetWidth ? Math.round(api.rootNode().clientWidth / slide.offsetWidth) : 1;
        },
        () => 1
    );
}

/**
 * Shows a single image over the full width, and several two at a time where the column is wide enough for it, to
 * swipe, step through or pick from thumbnails. On the first one plays the project's silent preview. Its demo takes
 * the full width once asked for. Every image is shown in a frame of the first one's proportions, so stepping
 * through them never moves the page below.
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
    const perView = useSlidesPerView(api);
    const operable = images.length > perView;
    const inView = Array.from({ length: perView }, (_, offset) => (shown + offset) % images.length);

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
            className="@container gap-cluster"
        >
            <WorkCard className="relative py-0">
                <CarouselContent className="-ml-compact">
                    {images.map(({ label, view }, index) => (
                        <CarouselItem
                            key={index}
                            aria-label={label}
                            // Off screen, so the keyboard shouldn't reach what is on it.
                            inert={!inView.includes(index) || demoOpen}
                            className={cn("pl-compact", several && !demoOpen && "@3xl:basis-1/2")}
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
                        // Where the card above is a band, this row keeps the gutter and its distance from the next band.
                        "flex items-center justify-between gap-section max-lg:px-gutter max-lg:pb-cluster",
                        // Two that are both in view leave nothing to operate. In CSS, so it holds from the first paint.
                        images.length === 2 && "@3xl:hidden"
                    )}
                >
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
                                    aria-pressed={inView.includes(index)}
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
                            {inView.map((index) => index + 1).join(", ")} / {images.length}
                        </span>
                        <CarouselPrevious aria-label="Previous image" className="static translate-y-0 rounded-lg" size="icon" />
                        <CarouselNext aria-label="Next image" className="static translate-y-0 rounded-lg" size="icon" />
                    </div>
                </div>
            )}
        </Carousel>
    );
}
