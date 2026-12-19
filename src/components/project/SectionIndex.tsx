"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ArticleSection } from "@/lib/article-sections";

// Short articles don't need an index.
const MIN_SECTIONS = 3;

// A section is current once its heading passes this share of the window height.
const READING_LINE = 0.35;

/** The article's table of contents: a bar above the text that stays in view and marks the current section. */
export function SectionIndex({ sections }: { sections: ArticleSection[] }) {
    const [currentId, setCurrentId] = useState<string | null>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const visible = sections.length >= MIN_SECTIONS;

    // Keeps the current entry in view when the bar itself scrolls, without moving the page.
    useEffect(() => {
        const list = listRef.current;
        const entry = list?.querySelector<HTMLElement>("[aria-current]");
        if (!list || !entry) return;
        const offset = entry.getBoundingClientRect().left - list.getBoundingClientRect().left;
        list.scrollLeft += offset - (list.clientWidth - entry.offsetWidth) / 2;
    }, [currentId]);

    useEffect(() => {
        if (!visible) return;

        let request = 0;
        const update = () => {
            request = 0;
            const line = window.innerHeight * READING_LINE;
            const passed = sections.filter(({ id }) => {
                const heading = document.getElementById(id);
                return heading && heading.getBoundingClientRect().top <= line;
            });
            setCurrentId(passed.at(-1)?.id ?? null);
        };
        const schedule = () => {
            request ||= requestAnimationFrame(update);
        };

        schedule();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(request);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
        };
    }, [sections, visible]);

    if (!visible) return null;

    return (
        // Below `lg` it parks under the navbar. From `lg` up it shares the navbar's row, left of the menu button.
        <nav
            aria-label="Sections"
            className="sticky top-navbar z-10 border-b border-border bg-background lg:top-0 lg:pr-menu"
        >
            <ul
                ref={listRef}
                // The faded edges say that there is more to scroll to.
                className="no-scrollbar flex h-12 items-center gap-compact overflow-x-auto px-inline lg:h-navbar mask-[linear-gradient(to_right,transparent,black_var(--spacing-gutter),black_calc(100%-var(--spacing-gutter)),transparent)]"
            >
                {sections.map(({ id, title }) => {
                    const current = id === currentId;
                    return (
                        <li key={id} className="shrink-0">
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="font-sans normal-case text-muted-foreground aria-[current]:bg-muted aria-[current]:text-foreground"
                            >
                                <a href={`#${id}`} aria-current={current ? "location" : undefined}>
                                    {title}
                                </a>
                            </Button>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
