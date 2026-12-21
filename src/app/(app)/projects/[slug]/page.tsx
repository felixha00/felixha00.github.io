import { notFound } from "next/navigation";

import { JsonLd } from "@/components/common/JsonLd";
import ProjectPage from "@/components/ProjectPage";
import { renderWriteup } from "@/components/project/ArticleBlocks";
import { renderReadme } from "@/components/project/ReadmeArticle";
import { fetchReadme } from "@/lib/readme";
import { openGraphBase, siteCard } from "@/lib/site";
import { projectJsonLd } from "@/lib/structured-data";
import { getNextProject, getProject, getProjectSlugs, type Project } from "@/sanity/lib/content";
import { urlFor } from "@/sanity/lib/image";

export const revalidate = 60; // Same as the project list, so edits in Sanity show up on both.

/** The project's share image, cropped to the site card's size. */
const shareImage = (project: Project) =>
    project.image ? urlFor(project.image).width(siteCard.width).height(siteCard.height).url() : undefined;

interface PageProps {
    params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
    return getProjectSlugs();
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
