"use client";

import type React from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { createGlobalState } from "react-use";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { DataCardBounds } from "@/components/cards/DataCard";
import { TimeCard } from "@/components/cards/TimeCard";
import { WeatherCard } from "@/components/cards/WeatherCard";
import { LastDeployCard } from "@/components/cards/LastDeployCard";
import { HomelabCard, HomelabStatusProvider } from "@/components/cards/HomelabCard";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useRestoredPage } from "@/components/common/RestoredPage";
import { cn } from "@/lib/utils";
import { AFTER_CATEGORIES_DELAY } from "@/components/home/entrance";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    type CarouselApi,
} from "@/components/ui/carousel";

type LiveCard = { Component: React.ComponentType; label: string };

const CARDS: LiveCard[] = [
    { Component: TimeCard, label: "Local Time" },
    { Component: WeatherCard, label: "Weather" },
    { Component: HomelabCard, label: "Homelab" },
    { Component: LastDeployCard, label: "Last Deploy" },
];

type Arrangement = "single" | "columns" | "rows" | "grid";
type PagedArrangement = Exclude<Arrangement, "grid">;
type Layout = { arrangement: Arrangement; bounded: boolean };
/** `initial` is true until the layout first changes. */
type PanelLayout = Layout & { initial: boolean };

const CARDS_PER_PAGE: Record<PagedArrangement, number> = { single: 1, columns: 2, rows: 2 };

// The layout follows the panel's own box rather than the viewport, because the
// panel is about half the viewport wide and its height depends on the window.
// Cards fit their own content (see DataCard), so these only keep a card from
// getting smaller than about 280x240, where little besides its headline fits.
// One column needs more height for the same rows: its pager takes a row too.
const TWO_COLUMN_MIN_WIDTH = 600;
const GRID_MIN_HEIGHT = 530;
const ROWS_MIN_HEIGHT = 600;

function computeLayout(width: number, height: number, bounded: boolean): Layout {
    const twoColumns = width >= TWO_COLUMN_MIN_WIDTH;
    // An unbounded panel is as tall as its cards, so choosing rows from that
    // height would feed back into itself.
    const twoRows = bounded && height >= (twoColumns ? GRID_MIN_HEIGHT : ROWS_MIN_HEIGHT);
    const arrangement = twoColumns ? (twoRows ? "grid" : "columns") : twoRows ? "rows" : "single";
    return { arrangement, bounded };
}

function usePanelLayout(ref: React.RefObject<HTMLElement | null>): PanelLayout | null {
    const [layout, setLayout] = useState<PanelLayout | null>(null);

    // Measured before the first paint, so the cards are never missing from a frame.
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;

        // Tailwind's md breakpoint, where the hero becomes a fixed-height row.
        // Crossing it resizes the panel, so the observer re-reads it.
        const fixedHeight = window.matchMedia("(min-width: 48rem)");
        const measure = () => {
            const { width, height } = el.getBoundingClientRect();
            const next = computeLayout(width, height, fixedHeight.matches);
            setLayout((prev) =>
                prev?.arrangement === next.arrangement && prev.bounded === next.bounded
                    ? prev
                    : { ...next, initial: prev === null }
            );
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [ref]);

    return layout;
}

// From md up the panel is a framed half of the hero and its cards are denser.
const PANEL_CLASS =
    "relative md:h-full md:min-h-0 md:overflow-hidden md:border md:bg-background/80 px-gutter pb-section md:p-card md:**:data-[slot=card]:min-h-0 md:**:data-[slot=card]:rounded-lg md:**:data-[slot=card]:py-card-compact md:**:data-[slot=card]:gap-card-compact md:**:data-[slot=card-header]:px-card md:**:data-[slot=card-content]:px-card";

function toPages(cards: LiveCard[], size: number): LiveCard[][] {
    return Array.from({ length: Math.ceil(cards.length / size) }, (_, i) =>
        cards.slice(i * size, (i + 1) * size)
    );
}

const pageLabel = (page: LiveCard[]) => page.map(({ label }) => label).join(" and ");

const PAGE_CLASS: Record<PagedArrangement, string> = {
    // On phones the next card peeks in to show there is more to swipe to.
    single: "basis-[min(85%,26rem)] md:basis-full",
    columns: "grid-cols-2",
    rows: "grid-rows-2",
};

function CardPager({
    pages,
    activeIndex,
    onSelect,
}: {
    pages: LiveCard[][];
    activeIndex: number;
    onSelect: (index: number) => void;
}) {
    return (
        <Card
            size="sm"
            role="group"
            aria-label="Choose live status cards"
            className="shrink-0 flex-row items-center justify-between px-card-compact"
        >
            <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => onSelect(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous live cards"
                className="relative after:absolute after:-inset-card-compact"
            >
                <CaretLeftIcon />
            </Button>
            <div className="flex">
                {pages.map((page, i) => (
                    <Button
                        key={pageLabel(page)}
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => onSelect(i)}
                        aria-label={`Show ${pageLabel(page)}`}
                        aria-current={i === activeIndex ? "true" : undefined}
                        className="relative after:absolute after:inset-x-0 after:-inset-y-card-compact"
                    >
                        <span
                            aria-hidden
                            className={cn(
                                "block size-1.5 rounded-full bg-foreground/70 transition-[transform,opacity] duration-300 ease-in-out motion-reduce:transition-none",
                                i === activeIndex ? "scale-125 opacity-100" : "opacity-30"
                            )}
                        />
                    </Button>
                ))}
            </div>
            <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => onSelect(activeIndex + 1)}
                disabled={activeIndex === pages.length - 1}
                aria-label="Next live cards"
                className="relative after:absolute after:-inset-card-compact"
            >
                <CaretRightIcon />
            </Button>
        </Card>
    );
}

/** The page each arrangement was last on. Outlives the panel. */
const useLastPages = createGlobalState<Partial<Record<PagedArrangement, number>>>({});

function PagedCards({
    arrangement,
    delay,
}: {
    arrangement: PagedArrangement;
    /** Seconds until the cards fade in. */
    delay: number;
}) {
    const [api, setApi] = useState<CarouselApi>();
    const restored = useRestoredPage();
    const [lastPages, setLastPages] = useLastPages();
    // A restored page opens on the cards that the visitor left it on.
    const [startIndex] = useState(restored ? (lastPages[arrangement] ?? 0) : 0);
    const [activeIndex, setActiveIndex] = useState(startIndex);
    const reduceMotion = useReducedMotion();
    const pages = toPages(CARDS, CARDS_PER_PAGE[arrangement]);

    useEffect(() => {
        if (!api) return;
        const onSelect = () => {
            const index = api.selectedScrollSnap();
            setActiveIndex(index);
            setLastPages((pages) => ({ ...pages, [arrangement]: index }));
        };
        onSelect();
        api.on("select", onSelect);
        api.on("reInit", onSelect);
        return () => {
            api.off("select", onSelect);
            api.off("reInit", onSelect);
        };
    }, [api, arrangement, setLastPages]);

    return (
        <motion.div
            className={cn(PANEL_CLASS, "flex flex-col gap-section")}
            initial={restored ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay }}
        >
            <Carousel
                orientation="horizontal"
                opts={{ duration: reduceMotion ? 0 : 20, startIndex }}
                setApi={setApi}
                aria-label="Live status cards"
                className="min-h-0 flex-1"
            >
                <CarouselContent>
                    {pages.map((page) => (
                        <CarouselItem
                            key={pageLabel(page)}
                            // The carousel clips at the card edge, so the
                            // card outline has to sit inside it.
                            className={cn(
                                "grid min-h-0 gap-section **:data-[slot=card]:ring-inset",
                                PAGE_CLASS[arrangement]
                            )}
                        >
                            {page.map(({ Component, label }) => (
                                <div key={label} className="min-h-0 min-w-0">
                                    <Component />
                                </div>
                            ))}
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
            <CardPager
                pages={pages}
                activeIndex={activeIndex}
                onSelect={(index) => api?.scrollTo(index)}
            />
        </motion.div>
    );
}

function CardGrid() {
    const restored = useRestoredPage();
    return (
        <motion.div
            role="region"
            aria-label="Live status cards"
            className={cn(PANEL_CLASS, "grid grid-cols-2 grid-rows-2 gap-section")}
            initial={restored ? false : "hidden"}
            animate="visible"
            variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.1, delayChildren: 0.35 } },
            }}
        >
            {CARDS.map(({ Component, label }) => (
                <motion.div
                    key={label}
                    className="min-h-0"
                    variants={{
                        hidden: { opacity: 0 },
                        visible: { opacity: 1, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
                    }}
                >
                    <Component />
                </motion.div>
            ))}
        </motion.div>
    );
}

export default function LiveCardPanel() {
    const panelRef = useRef<HTMLDivElement>(null);
    const layout = usePanelLayout(panelRef);
    // Below md the panel comes after the category cards, so it waits for them. A later layout
    // change fades the new cards in without the wait.
    const waitsForCategories = layout?.initial && !layout.bounded;

    // HomelabStatusProvider sits above the layout switch so its poll loop and
    // countdown survive it. The grid and the paged cards stay separate trees
    // because a static grid can't carry carousel ARIA semantics.
    // Below md the panel has no definite height, so nothing here may ask for a
    // percentage of one: Safari collapses the slides to zero height.
    return (
        <HomelabStatusProvider>
            {/* NOTE: the server sends no cards, because their layout is measured. Below md they would push the rest of
                the page down when they come in, so this keeps the height they have there once their data has loaded. */}
            <div ref={panelRef} className="min-h-[28.8125rem] md:min-h-0 min-w-0 h-auto md:h-full">
                {layout && (
                    <DataCardBounds bounded={layout.bounded}>
                        {layout.arrangement === "grid" ? (
                            <CardGrid />
                        ) : (
                            <PagedCards
                                key={layout.arrangement}
                                arrangement={layout.arrangement}
                                delay={waitsForCategories ? AFTER_CATEGORIES_DELAY : 0.2}
                            />
                        )}
                    </DataCardBounds>
                )}
            </div>
        </HomelabStatusProvider>
    );
}
