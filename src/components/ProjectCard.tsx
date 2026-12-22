"use client";

import { getProjectCategoryConfig } from "@/config/project-categories";
import { useAutoplayInView } from "@/hooks/use-autoplay-in-view";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useSettledHover } from "@/hooks/use-settled-hover";
import { formatProjectDate } from "@/lib/project-date";
import { cn } from "@/lib/utils";
import { urlFor } from "@/sanity/lib/image";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { RoleKeycap } from "@/components/common/RoleKeycap";
import { isRole, roleTitle } from "@/config/taxonomy";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardAction,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarBlankIcon, StackIcon, TrophyIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ProjectSummary } from "@/sanity/lib/content";
import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import { CardClip, CardClipButton, useCardClip } from "./project/CardClip";
import { canPlay } from "./project/VideoPlayer";
import { CardPhotoAccent } from "./project/CardPhotoAccent";
import { InfiniteSlider } from "./motion-primitives/InfiniteSlider";
import GridBackground from "./fluff/GridBackground";
import { TextShimmer } from "./motion-primitives/TextShimmer";

const px = (value: string) => Number.parseFloat(value) || 0;

function useFirstLineStack(stack: string[]) {
    const footerRef = useRef<HTMLDivElement>(null);
    const overflowMeasureRef = useRef<HTMLSpanElement>(null);
    const tagMeasureRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const [visibleCount, setVisibleCount] = useState(stack.length);

    useLayoutEffect(() => {
        const footer = footerRef.current;
        if (!footer) return;

        let animationFrame = 0;

        const measure = () => {
            cancelAnimationFrame(animationFrame);
            animationFrame = requestAnimationFrame(() => {
                const styles = window.getComputedStyle(footer);
                const innerWidth =
                    footer.clientWidth - px(styles.paddingLeft) - px(styles.paddingRight);
                const gap = px(styles.columnGap || styles.gap);
                const widths = stack.map((_, index) =>
                    tagMeasureRefs.current[index]?.getBoundingClientRect().width ?? 0
                );
                const allTagsWidth = widths.reduce(
                    (total, width, index) => total + width + (index > 0 ? gap : 0),
                    0
                );

                if (allTagsWidth <= innerWidth) {
                    setVisibleCount((current) =>
                        current === stack.length ? current : stack.length
                    );
                    return;
                }

                const overflowWidth =
                    overflowMeasureRef.current?.getBoundingClientRect().width ?? 0;
                const availableWidth = Math.max(0, innerWidth - overflowWidth - gap);
                let usedWidth = 0;
                let nextVisibleCount = 0;

                for (const width of widths) {
                    const nextWidth =
                        usedWidth + width + (nextVisibleCount > 0 ? gap : 0);
                    if (nextWidth > availableWidth) break;

                    usedWidth = nextWidth;
                    nextVisibleCount += 1;
                }

                setVisibleCount((current) =>
                    current === nextVisibleCount ? current : nextVisibleCount
                );
            });
        };

        measure();

        const resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(footer);
        tagMeasureRefs.current.forEach((tag) => {
            if (tag) resizeObserver.observe(tag);
        });
        if (overflowMeasureRef.current) {
            resizeObserver.observe(overflowMeasureRef.current);
        }

        return () => {
            cancelAnimationFrame(animationFrame);
            resizeObserver.disconnect();
        };
    }, [stack]);

    return { footerRef, overflowMeasureRef, tagMeasureRefs, visibleCount };
}

function ProjectOutcomeItem({
    outcome,
}: {
    outcome: ProjectSummary["outcome"];
}) {
    const textRef = useRef<HTMLDivElement>(null);
    const [offset, setOffset] = useState(0);
    const prefersReducedMotion = useReducedMotion();

    useLayoutEffect(() => {
        const el = textRef.current;
        if (!el) return;
        const measure = () => {
            const available = el.parentElement?.clientWidth ?? 0;
            setOffset(Math.max(0, el.offsetWidth - available));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        if (el.parentElement) ro.observe(el.parentElement);
        return () => ro.disconnect();
    }, [outcome]);

    if (!outcome) return null;

    const shouldAnimate = !prefersReducedMotion && offset > 0;

    return (
        <div className="absolute left-card top-card z-10 max-w-[calc(100%-2*var(--spacing-card))]">
            <Item variant="default" className="shadow-md bg-card overflow-hidden">
                <ItemMedia variant="icon" className="text-muted-foreground shrink-0">
                    <TrophyIcon />
                </ItemMedia>
                <ItemContent className="min-w-0 overflow-hidden">
                    <motion.div
                        ref={textRef}
                        className="w-max"
                        animate={shouldAnimate ? { x: [0, -offset] } : { x: 0 }}
                        transition={shouldAnimate ? {
                            duration: Math.max(1.5, offset / 40),
                            ease: "easeInOut",
                            repeat: Infinity,
                            repeatType: "mirror",
                            repeatDelay: 1.5,
                        } : { duration: 0 }}
                    >
                        <ItemTitle className="line-clamp-none whitespace-nowrap w-max">
                            <TextShimmer className="[--base-color:var(--color-muted-foreground)] [--base-gradient-color:var(--color-foreground)]">
                                {outcome}
                            </TextShimmer>
                        </ItemTitle>
                    </motion.div>
                </ItemContent>
            </Item>
        </div>
    );
}

// Mounted only while shown: an idle marquee still animates every frame.
function ProjectTitleMarquee({ title, show }: { title: string; show: boolean }) {
    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    aria-hidden
                    className="absolute inset-0 overflow-hidden whitespace-nowrap mix-blend-difference"
                    style={{ containerType: "size", lineHeight: 1 }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                    <InfiniteSlider speed={24}>
                        <span className="font-pixel text-[100cqh] font-bold uppercase tracking-tighter">
                            {title.replaceAll(" ", "")}
                        </span>
                    </InfiniteSlider>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

type ProjectCardProps = {
    project: ProjectSummary;
    /** `sizes` of the card's image, which depends on the grid the card sits in. */
    imageSizes: string;
    /** Pass "eager" for cards that are above the fold. */
    imageLoading?: ImageProps["loading"];
};

export default function ProjectCard({ project, imageSizes, imageLoading }: ProjectCardProps) {
    const category = useMemo(
        () => getProjectCategoryConfig(project.category ?? ""),
        [project.category]
    );
    const CategoryIcon = category?.icon ?? StackIcon;
    const projectHref = project.slug ? `/projects/${project.slug}` : "/projects";
    const roles = useMemo(() => project.roles ?? [], [project.roles]);
    const stack = useMemo(() => project.stack ?? [], [project.stack]);
    const { footerRef, overflowMeasureRef, tagMeasureRefs, visibleCount } =
        useFirstLineStack(stack);
    const visibleStack = stack.slice(0, visibleCount);
    const overflowStack = stack.slice(visibleCount);
    const dateLabel = formatProjectDate(project.date, project.isCurrent);
    const { hovered, hoverProps } = useSettledHover();
    const [focused, setFocused] = useState(false);
    // With reduced motion the clip waits for its button.
    const autoplays = !useReducedMotion();
    const clipUrl = project.demo?.clipUrl;
    const { ref: clipAreaRef, plays: clipInView } = useAutoplayInView<HTMLDivElement>(autoplays && Boolean(clipUrl));
    const clip = useCardClip(autoplays && (hovered || focused || clipInView));

    return (
        <Card
            className="group relative h-full w-full pt-0 px-0 transition-colors hover:ring-foreground/20"
            {...hoverProps}
            onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
            onBlur={() => setFocused(false)}
        >
            <GridBackground />
            <ProjectOutcomeItem outcome={project.outcome} />
            <div className="relative">
                <Link
                    href={projectHref}
                    className="relative block no-underline outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    aria-label={`View ${project.title ?? "project"}`}
                >
                    <AspectRatio ratio={16 / 9} className="bg-muted">
                        <div ref={clipAreaRef} className="relative h-full w-full overflow-hidden">
                            {project.image ? (
                                <Image
                                    src={urlFor(project.image).width(768).height(432).fit("crop").url()}
                                    alt={project.image.alt || project.title || "Project image"}
                                    fill
                                    sizes={imageSizes}
                                    loading={imageLoading}
                                    className={cn(
                                        "object-cover",
                                        // Still under a clip: many clips open on the image itself, and at two sizes
                                        // the fade between them shows it double.
                                        !clipUrl && "duration-500 group-hover:scale-105"
                                    )}
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
                                    <StackIcon className="size-12" />
                                </div>
                            )}
                            {clipUrl && <CardClip src={clipUrl} clip={clip} />}
                            {/* The clip takes the marquee's place, because both would move over the same image. */}
                            {project.title && !clipUrl && (
                                <ProjectTitleMarquee title={project.title} show={hovered} />
                            )}
                            {project.demo && canPlay(project.demo) && (
                                <Badge variant="secondary" className="absolute right-card bottom-card">
                                    Demo
                                </Badge>
                            )}
                        </div>
                    </AspectRatio>
                </Link>
                {clipUrl && <CardClipButton clip={clip} title={project.title ?? "project"} />}
            </div>
            <Link
                href={projectHref}
                // Grows down to the footer, so the photo accent always reaches it.
                className="relative block grow no-underline outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label={`View ${project.title ?? "project"}`}
            >
                <CardPhotoAccent image={project.image} />
                <CardHeader className="relative">
                    <div className="flex flex-wrap items-center gap-compact">
                        {roles.length > 0 && (
                            <div
                                className="role-keycaps flex -space-x-compact mr-nudge"
                                data-pressing={hovered || focused || undefined}
                            >
                                {roles.filter(isRole).map((role) => (
                                    <RoleKeycap key={role} role={role} title={roleTitle(role)} />
                                ))}
                            </div>
                        )}
                        <Badge variant="outline">
                            <CategoryIcon data-icon="inline-start" />
                            {category?.title || "Project"}
                        </Badge>
                        <Badge variant="secondary">
                            {project.for?.name || "Personal"}
                        </Badge>
                    </div>
                    {dateLabel && (
                        <CardAction className="flex items-center gap-compact text-xs text-muted-foreground">
                            <CalendarBlankIcon className="size-3" />
                            {dateLabel}
                        </CardAction>
                    )}
                    <CardTitle className="font-display text-xl mt-section">
                        {project.title}
                    </CardTitle>
                    {project.summary && (
                        <CardDescription className="line-clamp-2">
                            {project.summary}
                        </CardDescription>
                    )}
                </CardHeader>
            </Link>

            <CardFooter
                ref={footerRef}
                className="relative mt-auto min-h-14 justify-start gap-compact overflow-hidden"
            >
                <div aria-hidden className="pointer-events-none invisible absolute flex items-center gap-compact">
                    {stack.map((tech, index) => (
                        <span
                            key={`${tech}-${index}`}
                            ref={(node) => {
                                tagMeasureRefs.current[index] = node;
                            }}
                        >
                            <Badge variant="outline" className="max-w-28 truncate">
                                {tech}
                            </Badge>
                        </span>
                    ))}
                    <span ref={overflowMeasureRef}>
                        <Button type="button" variant="outline" size="xs">
                            +{stack.length} more
                        </Button>
                    </span>
                </div>
                <div className="flex min-w-0 flex-1 items-center gap-compact overflow-hidden">
                    {visibleStack.length > 0 ? (
                        visibleStack.map((tech, index) => (
                            <Badge
                                key={`${tech}-${index}`}
                                variant="outline"
                                className="max-w-28 truncate"
                            >
                                {tech}
                            </Badge>
                        ))
                    ) : (
                        <span className="sr-only">No tools listed</span>
                    )}
                </div>
                {overflowStack.length > 0 && (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                aria-label={`Show ${overflowStack.length} more tools`}
                            >
                                +{overflowStack.length} more
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-56">
                            <div className="flex flex-wrap gap-compact">
                                {overflowStack.map((tech, index) => (
                                    <Badge
                                        key={`${tech}-${visibleCount + index}`}
                                        variant="secondary"
                                        className="max-w-full truncate"
                                    >
                                        {tech}
                                    </Badge>
                                ))}
                            </div>
                        </PopoverContent>
                    </Popover>
                )}
            </CardFooter>
        </Card>
    );
}
