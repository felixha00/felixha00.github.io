"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { animate, motion, scroll } from "motion/react";

const MotionLink = motion.create(Link);

export default function MiniSidebar() {
    // NOTE: crumbs come from the matched route tree, not usePathname(). When Vercel regenerates the
    // ISR home page it renders with the request URL `/index`, so the pathname there is "/index" while
    // the route tree is still the home page. The segments are those below the layout that renders
    // this sidebar, `(app)/layout.tsx`.
    const segments = useSelectedLayoutSegments();
    // A catch-all route arrives as one joined segment ("a/b"), so the path is rebuilt and split again
    // to give each part its own crumb. Route groups are folders, not part of the address.
    const route = segments.filter((segment) => !segment.startsWith("(")).join("/");
    // A project page's nameplate stays in place beside the rail, so the ruler does too.
    const pinned = segments[0] === "projects" && segments.length > 1;
    const [docHeight, setDocHeight] = useState(0);

    const rulerRef = useRef<HTMLDivElement>(null);
    // How far up the ruler was moved, so it can slide back from there on route change.
    const lastOffsetRef = useRef(0);

    const items = useMemo(() => {
        const parts = route.split("/").filter((part) => part !== "");
        const breadcrumbs = parts.map((part, index) => ({
            name: part.replace(/-/g, " "),
            href: "/" + parts.slice(0, index + 1).join("/"),
        }));
        return [{ name: "home", href: "/" }, ...breadcrumbs];
    }, [route]);

    // Slides the ruler back on route change. In `translate`, which adds to the scrolling in `transform`.
    useEffect(() => {
        const ruler = rulerRef.current;
        const distance = (pinned ? 0 : window.scrollY) - lastOffsetRef.current;
        if (!ruler || distance >= 0) return;

        const controls = animate(distance, 0, {
            duration: 0.9,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (latest) => {
                ruler.style.translate = `0 ${latest}px`;
            },
        });

        return () => {
            controls.stop();
            ruler.style.translate = "";
        };
    }, [route, pinned]);

    // Moves the ruler with the page. Browsers with scroll timelines do it off the main thread, so it never trails behind.
    useEffect(() => {
        const ruler = rulerRef.current;
        if (!ruler) return;

        let travel = 0;
        let detach = () => {};

        const measure = () => {
            const { scrollHeight, clientHeight } = document.documentElement;
            setDocHeight(scrollHeight);
            if (pinned || travel === scrollHeight - clientHeight) return;

            // Here and not after a render, so the ruler is never a frame out of step with a page of another height.
            detach();
            travel = scrollHeight - clientHeight;
            const movement = animate(
                ruler,
                { transform: ["translateY(0px)", `translateY(${-travel}px)`] },
                { ease: "linear" }
            );
            const stop = scroll(movement);
            detach = () => {
                stop();
                movement.cancel();
            };
        };
        const recordOffset = () => {
            lastOffsetRef.current = pinned ? 0 : window.scrollY;
        };
        measure();
        recordOffset();

        // NOTE: a ResizeObserver, because it runs after layout. Measuring on DOM changes forces an extra layout for each.
        const observer = new ResizeObserver(measure);
        observer.observe(document.body);
        window.addEventListener("resize", measure);
        window.addEventListener("scroll", recordOffset, { passive: true });

        return () => {
            detach();
            observer.disconnect();
            window.removeEventListener("resize", measure);
            window.removeEventListener("scroll", recordOffset);
        };
        // NOTE: starts over with each page. In Safari the observer alone is late, and the ruler jumps for a few frames.
    }, [route, pinned]);

    const tickInterval = 100;
    const ticksCount = Math.ceil(docHeight / tickInterval) + 1;

    return (
        <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            className="fixed left-0 top-0 h-screen z-40 bg-background project-page:bg-card project-page:bg-(image:--card-sheen) [view-transition-name:site-rail] border-r border-border w-rail min-w-rail flex-col items-center select-none overflow-hidden hidden lg:flex"
        >
            <div
                ref={rulerRef}
                className="absolute top-0 left-0 w-full pointer-events-none will-change-transform"
                style={{ height: docHeight }}
            >
                {/* 10px marks */}
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: `linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
                        backgroundSize: `10px 10px`,
                        width: "25%",
                        left: "75%",
                    }}
                />
                {/* 100px big marks */}
                {Array.from({ length: ticksCount }).map((_, i) => (
                    <div
                        key={i}
                        className="absolute left-0 w-full flex flex-col items-start"
                        style={{ top: `${i * tickInterval}px` }}
                    >
                        <div className="w-1/2 h-px bg-foreground/30" />
                        <span className="[writing-mode:vertical-rl] rotate-180 text-4xs font-sans text-muted-foreground mt-cluster ml-cluster">
                            {i * tickInterval}
                        </span>
                    </div>
                ))}
            </div>

            {/* The navbar's fade, which project pages draw in the colour of each part under it. */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 hidden h-navbar bg-linear-to-b from-card to-transparent project-page:block"
            />

            <nav className="relative flex flex-col-reverse items-center gap-cluster pb-gutter pt-lead-in w-full bg-linear-to-t from-background via-background/95 to-transparent project-page:from-card project-page:via-card/95 mt-auto z-50">
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;
                    return (
                        <React.Fragment key={item.href}>
                            <MotionLink
                                href={item.href}
                                initial={{ opacity: 0, x: -15 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                    duration: 0.4,
                                    delay: index * 0.05,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                                className={`
                                    nav-item
                                    [writing-mode:vertical-rl] rotate-180
                                    text-xs uppercase transition-colors duration-200
                                    whitespace-nowrap font-sans
                                    ${isLast
                                        ? "text-foreground font-semibold cursor-default pointer-events-none"
                                        : "text-muted-foreground hover:text-foreground"
                                    }
                                `}
                            >
                                {item.name}
                            </MotionLink>
                            {!isLast && (
                                <motion.span
                                    initial={{ opacity: 0, x: -15 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{
                                        duration: 0.4,
                                        delay: index * 0.05,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className="nav-item [writing-mode:vertical-rl] rotate-180 text-3xs text-muted-foreground/30"
                                >
                                    /
                                </motion.span>
                            )}
                        </React.Fragment>
                    );
                })}
            </nav>
        </motion.aside>
    );
}
