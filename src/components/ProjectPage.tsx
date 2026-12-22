import type { NextProject as NextProjectData, Project } from "@/sanity/lib/content";
import { PageTransition } from "./common/PageTransition";
import { ContactEmail } from "./common/ContactEmail";
import { CampaignPage } from "./project/CampaignPage";
import { Nameplate } from "./project/Nameplate";
import { NextProject } from "./project/NextProject";
import { ProjectArticle, type RenderedArticle } from "./project/ProjectArticle";
import { ProjectMedia } from "./project/ProjectMedia";
import { SpecSheet } from "./project/SpecSheet";

interface ProjectPageProps {
    project: Project;
    writeup: RenderedArticle | null;
    readme: RenderedArticle | null;
    next: NextProjectData | null;
}

/** A project as a split view: a fixed nameplate, and the work scrolling beside it. */
export default function ProjectPage({ project, writeup, readme, next }: ProjectPageProps) {
    return (
        <PageTransition enter="wipe">
            <main
                data-project-page
                // The plate goes by the window, not by this element, which gets narrower when a project is long enough
                // for a scrollbar. That way it keeps its width from one project to the next.
                className="flex-1 bg-background lg:grid lg:grid-cols-[min(40vw,40rem)_minmax(0,1fr)]"
            >
                <Nameplate project={project} next={next} />

                <div className="flex min-w-0 flex-col lg:min-h-dvh">
                    {/* The navbar's fade. Here and not in the navbar, so the section index can cover it. */}
                    <div
                        aria-hidden
                        className="pointer-events-none sticky top-0 z-5 -mb-navbar hidden h-navbar shrink-0 bg-linear-to-b from-background to-transparent lg:block"
                    />
                    {/* Bands across the page with a rule between them; from `lg` up cards on the gutter, below the menu button. */}
                    <div className="flex flex-col max-lg:divide-y lg:gap-section lg:p-gutter lg:pt-navbar">
                        {/* Keyed, so the next project starts on its own cover. */}
                        <ProjectMedia key={project._id} project={project} />
                        <SpecSheet project={project} />
                        <CampaignPage campaign={project.campaign} />
                    </div>
                    {(writeup || readme) && (
                        <section
                            aria-label="About this project"
                            // From `lg` up an opening full-width block is the next card of the column, so no rule cuts it off.
                            className="border-t border-border pb-page-end lg:has-[>.article>[data-width=full]:first-child]:border-t-0"
                        >
                            <ProjectArticle writeup={writeup} readme={readme} />
                        </section>
                    )}
                    <section
                        aria-label="Contact"
                        // Clipped, because the email starts its reveal partly past the edge of the page.
                        className="mt-auto flex overflow-x-clip flex-wrap items-center justify-between gap-section border-t border-border p-gutter"
                    >
                        <p className="font-display text-xl leading-tight">Want to talk about this one?</p>
                        <ContactEmail />
                    </section>
                    {next && (
                        // Beside the work in a tall window, the nameplate leads to the next project instead.
                        <div className="border-t border-border bg-card p-gutter lg:tall:hidden">
                            <NextProject project={next} />
                        </div>
                    )}
                </div>
            </main>
        </PageTransition>
    );
}
