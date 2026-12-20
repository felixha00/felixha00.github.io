

import { Metadata } from "next";
import { Suspense } from "react";
import { PROJECTS_QUERY } from "@/sanity/lib/queries";
import { client } from "@/sanity/lib/client";
import { openGraphBase, siteName } from "@/lib/site";
import { PageTransition } from "@/components/common/PageTransition";
import ProjectGallery, { ProjectGalleryFallback } from "@/components/ProjectGallery";


const title = "Projects";
const shareTitle = `${title} | ${siteName}`;
const description = "A showcase of Felix Ha's work across software, hardware, visual branding, and ventures.";

export const metadata: Metadata = {
    title,
    description,
    alternates: {
        canonical: '/projects',
    },
    openGraph: {
        ...openGraphBase,
        url: '/projects',
        title: shareTitle,
        description,
    },
    twitter: {
        card: "summary_large_image",
        title: shareTitle,
        description,
    },
};

export const revalidate = 60; // ISR: Revalidate every 60 seconds

export default async function ProjectsPage() {
    const projects = await client.fetch(PROJECTS_QUERY);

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
