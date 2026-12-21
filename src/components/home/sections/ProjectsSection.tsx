import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import type { SectionOf } from "./types";

export function ProjectsSection({ section }: { section: SectionOf<"projectsSection"> }) {
    return (
        <div className="grid gap-section p-gutter md:grid-cols-2">
            {section.projects?.map((project) => (
                <ProjectCard
                    key={project._id}
                    project={project}
                    imageSizes="(min-width: 768px) 50vw, 100vw"
                />
            ))}
        </div>
    );
}

export function AllProjectsButton() {
    return (
        <Button asChild variant="link" size="sm" className="-mr-cluster">
            <Link href="/projects">
                View all <span className="sr-only">projects</span>
                <ArrowRightIcon data-icon="inline-end" />
            </Link>
        </Button>
    );
}
