"use client";

import React, { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useRestoredPage } from "@/components/common/RestoredPage";
import { StateIcon } from "@/components/common/StateIcon";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import ProjectCard from "./ProjectCard";
import type { ProjectSummary } from "@/sanity/lib/content";
import { getProjectCategoryConfig, PROJECT_CATEGORIES } from "@/config/project-categories";
import { SquaresFourIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";

// Both follow the gallery grid below: 1, 2 or 3 columns.
const CARD_IMAGE_SIZES = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw";
const FIRST_ROW_COUNT = 3;

/** The filter that shows every category. */
const ALL = "all";

const SETTLE = { duration: 0.4, ease: [0.16, 1, 0.3, 1] } as const;

/** Brings a card in from just below, in the order of the grid. When a filter moves it, it slides to its new place. */
function CardEntrance({ index, children }: { index: number; children: React.ReactNode }) {
    const restored = useRestoredPage();
    const reducedMotion = useReducedMotion();
    return (
        <motion.div
            layout={reducedMotion ? false : "position"}
            initial={restored ? false : { y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
                ...SETTLE,
                delay: index * 0.05,
                // Together and at once, because it answers a press.
                layout: SETTLE,
            }}
        >
            {children}
        </motion.div>
    );
}

/** The frame of the gallery and its fallback, so swapping one for the other doesn't move anything. */
function GalleryLayout({ filters, children }: { filters: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="flex flex-1 grow flex-col gap-section">
            {filters}
            <div className="flex flex-1 flex-col">{children}</div>
        </div>
    );
}

function ProjectGrid({ projects }: { projects: ProjectSummary[] }) {
    return (
        <div className="grid grid-cols-1 gap-section md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
                <CardEntrance key={project._id} index={index}>
                    <ProjectCard
                        project={project}
                        imageSizes={CARD_IMAGE_SIZES}
                        imageLoading={index < FIRST_ROW_COUNT ? "eager" : "lazy"}
                    />
                </CardEntrance>
            ))}
        </div>
    );
}

interface ProjectGalleryProps {
    projects: ProjectSummary[];
}

/**
 * The gallery before it reads the URL's filter, and all the static HTML holds: every project, so crawlers can
 * follow each one. The filters stay skeletons, because they can't work yet and would show "All" while the URL
 * asks for a category.
 */
export function ProjectGalleryFallback({ projects }: ProjectGalleryProps) {
    return (
        <GalleryLayout
            filters={
                <div className="flex flex-wrap gap-cluster">
                    {/* One for "All" and one per category. */}
                    {Array.from({ length: PROJECT_CATEGORIES.length + 1 }, (_, index) => (
                        <Skeleton key={index} className="h-7 w-28" />
                    ))}
                </div>
            }
        >
            <ProjectGrid projects={projects} />
        </GalleryLayout>
    );
}

export default function ProjectGallery({ projects }: ProjectGalleryProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // The URL is the only place the filter lives, so links to this page and the filter can't disagree.
    const searchQuery = searchParams.get("q") || "";
    const activeCategory = searchParams.get("cat") || ALL;

    const searched = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return projects.filter(({ title, summary, stack }) =>
            [title, summary, ...(stack ?? [])].some((text) => text?.toLowerCase().includes(query))
        );
    }, [projects, searchQuery]);

    const filteredProjects =
        activeCategory === ALL ? searched : searched.filter(({ category }) => category === activeCategory);

    const countIn = (slug: string) => searched.filter(({ category }) => category === slug).length;

    // A search can miss in any category, so only an empty category shows its own icon.
    const emptyCategory = searchQuery ? undefined : getProjectCategoryConfig(activeCategory);

    // NOTE: the History API and not the router, because the filter needs nothing from the server. Next keeps
    // useSearchParams() in step with it.
    const setParams = (params: URLSearchParams) =>
        window.history.replaceState(null, "", params.size > 0 ? `?${params}` : pathname);

    const handleCategoryChange = (value: string) => {
        const params = new URLSearchParams(searchParams);
        if (value === ALL) params.delete("cat");
        else params.set("cat", value);
        setParams(params);
    };

    const clearFilters = () => {
        const params = new URLSearchParams(searchParams);
        params.delete("q");
        params.delete("cat");
        setParams(params);
    };

    return (
        <GalleryLayout
            filters={
                <div className="flex flex-col items-stretch justify-between gap-stack md:flex-row md:items-center">
                    <ToggleGroup
                        type="single"
                        value={activeCategory}
                        onValueChange={(value) => {
                            if (value) handleCategoryChange(value);
                        }}
                        variant="outline"
                        size="sm"
                        spacing={1}
                        className="flex-wrap justify-start"
                    >
                        <ToggleGroupItem value={ALL}>
                            <SquaresFourIcon data-icon="inline-start" />
                            All
                            <span className="ml-inline font-mono text-3xs tabular-nums opacity-45">
                                {searched.length}
                            </span>
                        </ToggleGroupItem>
                        {PROJECT_CATEGORIES.map((cat) => {
                            const Icon = cat.icon;

                            return (
                                <ToggleGroupItem key={cat.slug} value={cat.slug}>
                                    <Icon data-icon="inline-start" />
                                    {cat.title}
                                    <span className="ml-inline font-mono text-3xs tabular-nums opacity-45">
                                        {countIn(cat.slug)}
                                    </span>
                                </ToggleGroupItem>
                            );
                        })}
                    </ToggleGroup>
                </div>
            }
        >
            {filteredProjects.length === 0 ? (
                <Empty className="group">
                    <EmptyHeader>
                        <EmptyMedia>
                            {/* Keyed, so each category prints its icon anew. */}
                            <StateIcon
                                key={activeCategory}
                                icon={emptyCategory?.icon ?? MagnifyingGlassIcon}
                                motion={emptyCategory?.motion}
                            />
                        </EmptyMedia>
                        <EmptyTitle className="font-display text-3xl tracking-normal">No projects found</EmptyTitle>
                        <EmptyDescription>
                            Nothing matches this filter yet.
                        </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button variant="ghost" onClick={clearFilters}>
                            Show all projects
                        </Button>
                    </EmptyContent>
                </Empty>
            ) : (
                <ProjectGrid projects={filteredProjects} />
            )}
        </GalleryLayout>
    );
}
