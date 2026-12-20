import { cache } from "react";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/common/JsonLd";
import ProjectPage from "@/components/ProjectPage";
import { renderWriteup } from "@/components/project/ArticleBlocks";
import { renderReadme } from "@/components/project/ReadmeArticle";
import { fetchReadme } from "@/lib/readme";
import { openGraphBase, siteCard } from "@/lib/site";
import { projectJsonLd } from "@/lib/structured-data";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import {
    PROJECT_QUERY,
    PROJECT_SEQUENCE_QUERY,
    PROJECT_SLUGS_QUERY,
} from "@/sanity/lib/queries";
import type {
    PROJECT_QUERY_RESULT,
    PROJECT_SEQUENCE_QUERY_RESULT,
} from "../../../../../sanity.types";

export const revalidate = 60; // Same as the project list, so edits in Sanity show up on both.

const getProject = cache((slug: string) =>
    client.fetch<PROJECT_QUERY_RESULT>(PROJECT_QUERY, { slug })
);

/** The project's share image, cropped to the site card's size. */
const shareImage = (project: NonNullable<PROJECT_QUERY_RESULT>) =>
    project.image ? urlFor(project.image).width(siteCard.width).height(siteCard.height).url() : undefined;

/** The project after this one in the list, starting over at the end. Null when it is the only one. */
async function getNextProject(slug: string) {
    const projects = await client.fetch<PROJECT_SEQUENCE_QUERY_RESULT>(PROJECT_SEQUENCE_QUERY);
    const index = projects.findIndex((project) => project.slug === slug);
    const next = projects[(index + 1) % projects.length];
    return next && next.slug !== slug ? next : null;
}

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
    const slugs = await client.fetch(PROJECT_SLUGS_QUERY);
    return slugs.map((item: { slug: string }) => ({
        slug: item.slug,
    }));
}

export async function generateMetadata(props: PageProps) {
    const { slug } = await props.params;
    const project = await getProject(slug);

    if (!project) return {};

    const title = project.title ?? undefined;
    const description = project.summary ?? undefined;
    const ogImage = shareImage(project);

    return {
        title,
        description,
        alternates: {
            canonical: `/projects/${slug}`,
        },
        openGraph: {
            ...openGraphBase,
            url: `/projects/${slug}`,
            title,
            description,
            ...(ogImage && { images: [ogImage] }),
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            ...(ogImage && { images: [ogImage] }),
        },
    };
}

export default async function Page(props: PageProps) {
    const { slug } = await props.params;
    const [project, next] = await Promise.all([getProject(slug), getNextProject(slug)]);

    if (!project) {
        notFound();
    }

    const readme = project.readmeUrl ? await fetchReadme(project.readmeUrl) : null;

    return (
        <>
            <JsonLd data={projectJsonLd(project, slug, shareImage(project))} />
            <ProjectPage
                project={project}
                writeup={renderWriteup(project.content)}
                readme={readme && renderReadme(readme)}
                next={next}
            />
        </>
    );
}
