import type { PROJECT_QUERY_RESULT, PROJECT_SEQUENCE_QUERY_RESULT } from "../../sanity.types";
import { Card } from "./ui/card";
import { Nameplate } from "./project/Nameplate";
import { NextProject } from "./project/NextProject";
import { ProjectArticle, type RenderedArticle } from "./project/ProjectArticle";
import { ProjectPageTransition } from "./project/ProjectPageTransition";
import { SanityImage, WORK_SIZES } from "./project/SanityImage";
import { SpecSheet } from "./project/SpecSheet";

interface ProjectPageProps {
    project: NonNullable<PROJECT_QUERY_RESULT>;
    writeup: RenderedArticle | null;
    readme: RenderedArticle | null;
    next: PROJECT_SEQUENCE_QUERY_RESULT[number] | null;
}

/** A project as a split view: a fixed nameplate, and the work scrolling beside it. */
export default function ProjectPage({ project, writeup, readme, next }: ProjectPageProps) {
    return (
        <ProjectPageTransition>
            <main
                data-project-page
                className="flex-1 bg-background lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
            >
                <Nameplate project={project} next={next} />

                <div className="flex min-w-0 flex-col lg:min-h-dvh">
                    {/* The navbar's fade. Here and not in the navbar, so the section index can cover it. */}
                    <div
                        aria-hidden
                        className="pointer-events-none sticky top-0 z-5 -mb-navbar hidden h-navbar shrink-0 bg-linear-to-b from-background to-transparent lg:block"
                    />
                    {/* From `lg` up it starts below the menu button. */}
                    <div className="flex flex-col gap-section p-gutter lg:pt-navbar">
                        {project.image?.asset && (
                            <Card className="py-0">
                                <SanityImage
                                    image={project.image}
                                    alt={project.title ?? undefined}
                                    preload
                                    placeholder={project.imagePreview ? "blur" : "empty"}
                                    blurDataURL={project.imagePreview ?? undefined}
                                    sizes={WORK_SIZES}
                                    className="max-h-dvh w-full bg-muted object-contain"
                                />
                            </Card>
                        )}
                        <SpecSheet project={project} />
                    </div>
                    {(writeup || readme) && (
                        <section aria-label="About this project" className="border-t border-border pb-page-end">
                            <ProjectArticle writeup={writeup} readme={readme} />
                        </section>
                    )}
                    {next && (
                        // Beside the work, the nameplate leads to the next project instead.
                        <div className="mt-auto border-t border-border bg-card p-gutter lg:hidden">
                            <NextProject project={next} />
                        </div>
                    )}
                </div>
            </main>
        </ProjectPageTransition>
    );
}
