"use client";

import React, { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
import ProjectCard from "./ProjectCard";
import { Project } from "../../sanity.types";
import { getProjectCategoryConfig, PROJECT_CATEGORIES } from "@/config/const";
import { SquaresFourIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";

// Both follow the gallery grid below: 1, 2 or 3 columns.
const CARD_IMAGE_SIZES = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw";
const FIRST_ROW_COUNT = 3;

/** Brings a card in from just below, in the order of the grid. */
function CardEntrance({ index, children }: { index: number; children: React.ReactNode }) {
    const restored = useRestoredPage();
    return (
        <motion.div
            initial={restored ? false : { y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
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

function ProjectGrid({ projects }: { projects: Project[] }) {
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
    projects: Project[];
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
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const searchQuery = searchParams.get("q") || "";
    const [activeCategory, setActiveCategory] = useState(searchParams.get("cat") || "all");

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const matchesCategory = activeCategory === "all" || project.category === activeCategory;
            const query = searchQuery.toLowerCase();
            const matchesSearch =
                project.title?.toLowerCase().includes(query) ||
                project.summary?.toLowerCase().includes(query) ||
                project.stack?.some((stackItem) => stackItem.toLowerCase().includes(query));

            return matchesCategory && matchesSearch;
        });
    }, [projects, activeCategory, searchQuery]);

    const categoryCounts = useMemo(() => {
        const query = searchQuery.toLowerCase();
        const searched = query
            ? projects.filter(
                  (p) =>
                      p.title?.toLowerCase().includes(query) ||
                      p.summary?.toLowerCase().includes(query) ||
                      p.stack?.some((s) => s.toLowerCase().includes(query))
              )
            : projects;
        const counts: Record<string, number> = { all: searched.length };
        for (const p of searched) {
            if (p.category) counts[p.category] = (counts[p.category] ?? 0) + 1;
        }
        return counts;
    }, [projects, searchQuery]);

    // A search can miss in any category, so only an empty category shows its own icon.
    const emptyCategory = searchQuery ? undefined : getProjectCategoryConfig(activeCategory);

    const updateUrl = (key: string, value: string | null) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value && value !== "all") {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        router.replace(params.toString() ? `?${params.toString()}` : pathname, { scroll: false });
    };

    const handleCategoryChange = (value: string) => {
        setActiveCategory(value);
        updateUrl("cat", value);
    };

    const clearFilters = () => {
        setActiveCategory("all");
        const params = new URLSearchParams(searchParams.toString());
        params.delete("q");
        params.delete("cat");
        router.replace(params.toString() ? `?${params.toString()}` : pathname, { scroll: false });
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
                        <ToggleGroupItem value="all">
                            <SquaresFourIcon data-icon="inline-start" />
                            All
                            <span className="ml-inline font-mono text-3xs tabular-nums opacity-45">
                                {categoryCounts.all ?? 0}
                            </span>
                        </ToggleGroupItem>
                        {PROJECT_CATEGORIES.map((cat) => {
                            const Icon = cat.icon;

                            return (
                                <ToggleGroupItem key={cat.slug} value={cat.slug}>
                                    <Icon data-icon="inline-start" />
                                    {cat.title}
                                    <span className="ml-inline font-mono text-3xs tabular-nums opacity-45">
                                        {categoryCounts[cat.slug] ?? 0}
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
