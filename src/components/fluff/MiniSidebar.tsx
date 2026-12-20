"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { animate, motion } from "motion/react";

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
    const [docHeight, setDocHeight] = useState(0);

    const sidebarRef = useRef<HTMLElement>(null);
    const rulerRef = useRef<HTMLDivElement>(null);
    // Tracks scroll position so we can animate the ruler back on route change
    const lastScrollRef = useRef(0);
    const isAnimatingRef = useRef(false);
    const setRulerYRef = useRef<((value: number) => void) | null>(null);

    const items = useMemo(() => {
        const parts = route.split("/").filter((part) => part !== "");
        const breadcrumbs = parts.map((part, index) => ({
            name: part.replace(/-/g, " "),
            href: "/" + parts.slice(0, index + 1).join("/"),
        }));
        return [{ name: "home", href: "/" }, ...breadcrumbs];
    }, [route]);

    // Nav item animation + ruler slide-back on route change
    useEffect(() => {
        if (rulerRef.current && lastScrollRef.current > 0) {
            isAnimatingRef.current = true;
            const controls = animate(-lastScrollRef.current, 0, {
                duration: 0.9,
                ease: [0.16, 1, 0.3, 1],
                onUpdate: (latest) => setRulerYRef.current?.(latest),
                onComplete: () => {
                    isAnimatingRef.current = false;
                    setRulerYRef.current?.(-window.scrollY);
                }
            });

            return () => controls.stop();
        }
    }, [route]);

    // Direct scroll sync — no lerp, ruler matches scroll position exactly
    useEffect(() => {
        if (!rulerRef.current) return;

        const handleResize = () => {
            setDocHeight(document.documentElement.scrollHeight);
        };
        handleResize();
        window.addEventListener("resize", handleResize);

        const observer = new MutationObserver(handleResize);
        observer.observe(document.body, { childList: true, subtree: true });

        const setRulerY = (value: number) => {
            if (!rulerRef.current) return;
            rulerRef.current.style.transform = `translate3d(0, ${value}px, 0)`;
        };
        setRulerYRef.current = setRulerY;

        setRulerY(-window.scrollY);
        lastScrollRef.current = window.scrollY;

        const handleScroll = () => {
            lastScrollRef.current = window.scrollY;
            if (!isAnimatingRef.current) {
                setRulerY(-window.scrollY);
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("scroll", handleScroll);
            observer.disconnect();
            setRulerYRef.current = null;
        };
    }, []);

    const tickInterval = 100;
    const ticksCount = Math.ceil(docHeight / tickInterval) + 1;

    return (
        <motion.aside
            ref={sidebarRef}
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
