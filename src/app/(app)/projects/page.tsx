

import { Suspense } from "react";
import { getProjects } from "@/sanity/lib/content";
import { pageMetadata } from "@/lib/page-metadata";
import { pageTitle, siteOwner } from "@/lib/site";
import { PageTransition } from "@/components/common/PageTransition";
import ProjectGallery, { ProjectGalleryFallback } from "@/components/ProjectGallery";

export const metadata = pageMetadata({
    title: pageTitle("Projects"),
    description: `Things ${siteOwner} has designed, engineered and made: web apps, hardware, custom playing cards and branding.`,
    path: "/projects",
});

export const revalidate = 60; // ISR: Revalidate every 60 seconds

export default async function ProjectsPage() {
    const projects = await getProjects();

    return (
        <PageTransition>
            <main className="flex flex-1 flex-col p-gutter pt-navbar">
                {/* NOTE: hidden, because the design shows no page title; crawlers and screen readers still need one. */}
                <h1 className="sr-only">Projects</h1>
                {/* ProjectGallery reads the filter with useSearchParams(), so the static HTML holds only this fallback. */}
                <Suspense fallback={<ProjectGalleryFallback projects={projects} />}>
                    {/* Fades the filtered gallery in over the fallback. */}
                    <PageTransition>
                        <ProjectGallery projects={projects} />
                    </PageTransition>
                </Suspense>
            </main>
        </PageTransition>
    );
}
