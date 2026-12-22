import { notFound } from "next/navigation";

import { JsonLd } from "@/components/common/JsonLd";
import ProjectPage from "@/components/ProjectPage";
import { renderWriteup } from "@/components/project/ArticleBlocks";
import { renderReadme } from "@/components/project/ReadmeArticle";
import { fetchReadme } from "@/lib/readme";
import { pageMetadata, projectDescription } from "@/lib/page-metadata";
import { pageTitle, siteCard } from "@/lib/site";
import { projectJsonLd } from "@/lib/structured-data";
import { getNextProject, getProject, getProjectSlugs, type Project } from "@/sanity/lib/content";
import { urlFor } from "@/sanity/lib/image";

export const revalidate = 60; // Same as the project list, so edits in Sanity show up on both.

/** The project's share image, cropped to the site card's size. */
function shareImage({ image, title }: Project) {
    if (!image?.asset) return undefined;
    const { width, height } = siteCard;
    return { url: urlFor(image).width(width).height(height).url(), width, height, alt: image.alt || title || "" };
}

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

    return pageMetadata({
        title: pageTitle(project.title ?? slug),
        description: projectDescription(project),
        path: `/projects/${slug}`,
        image: shareImage(project),
    });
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
            <JsonLd data={projectJsonLd(project, slug, shareImage(project)?.url)} />
            <ProjectPage
                project={project}
                writeup={renderWriteup(project.content)}
                readme={readme && renderReadme(readme)}
                next={next}
            />
        </>
    );
}
