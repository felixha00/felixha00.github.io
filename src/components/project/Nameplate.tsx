import Link from "next/link";
import { ArrowLeftIcon, ArrowUpRightIcon, DownloadSimpleIcon } from "@phosphor-icons/react/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProjectCategoryConfig } from "@/config/project-categories";
import { formatProjectDate } from "@/lib/project-date";
import type { NextProject as NextProjectData, Project } from "@/sanity/lib/content";
import { leadSpecs } from "./LeadSpecs";
import { NextProject } from "./NextProject";
import { ProjectWatermark } from "./ProjectWatermark";
import { SpecList } from "./Spec";

// Advance widths of Allo at its own spacing, in em. Measured per group of letters, rounded up.
function letterWidth(letter: string) {
    if (/[Iijl.,']/.test(letter)) return 0.24;
    if (/[frt]/.test(letter)) return 0.31;
    if (/[1-]/.test(letter)) return 0.41;
    if (letter === "W") return 0.95;
    if (/[Mmw]/.test(letter)) return 0.83;
    if (/[CGOQ]/.test(letter)) return 0.74;
    if (/[ADHNUVX]/.test(letter)) return 0.69;
    if (/[BKRY&]/.test(letter)) return 0.64;
    return 0.6;
}

/** The largest title size, up to `--title-cap`, at which the longest word fits on one line. */
function titleSize(title: string) {
    const widths = title
        .split(/\s+/)
        .map((word) => [...word].reduce((width, letter) => width + letterWidth(letter), 0));
    return `min(var(--title-cap), calc(100cqi / ${Math.max(...widths, 1).toFixed(2)}))`;
}

function formatFileSize(bytes: number) {
    return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}

function getLinks({ url, links, attachments }: Project) {
    return [
        { key: "project", href: url, label: "Visit project", detail: null, icon: ArrowUpRightIcon },
        ...(links ?? []).map((link) => ({
            key: link._key,
            href: link.url,
            label: link.label || "Link",
            detail: null,
            icon: ArrowUpRightIcon,
        })),
        ...(attachments ?? []).map((attachment, index) => ({
            key: `file-${index}`,
            href: attachment.url,
            label: attachment.title || "Download",
            detail: [attachment.extension?.toUpperCase(), attachment.size && formatFileSize(attachment.size)]
                .filter(Boolean)
                .join(" "),
            icon: DownloadSimpleIcon,
        })),
    ].filter((link): link is typeof link & { href: string } => Boolean(link.href));
}

/**
 * The panel that names the project. From `lg` up it stays in view beside the work, with the name at its top and
 * the lead facts and the links at its foot. The next project is there too where the window is tall enough.
 */
export function Nameplate({
    project,
    next,
}: {
    project: Project;
    next: NextProjectData | null;
}) {
    const title = project.title ?? "Untitled project";
    const category = getProjectCategoryConfig(project.category ?? "");
    const date = formatProjectDate(project.date, project.isCurrent);
    const links = getLinks(project);
    const lead = leadSpecs(project);

    return (
        <header className="relative isolate flex flex-col overflow-hidden border-border bg-card bg-(image:--card-sheen) pt-navbar max-lg:border-b lg:border-r lg:sticky lg:top-0 lg:h-dvh lg:self-start">
            {/* The navbar's fade in the plate's colour. Below `lg` the navbar is solid, so it starts under it. */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-navbar -z-10 h-navbar bg-linear-to-b from-card to-transparent lg:top-0"
            />

            <div className="flex min-h-0 flex-1 flex-col gap-section overflow-y-auto p-gutter">
                {/* From `lg` up it sits in the navbar's row, across from the logo. */}
                <div className="flex shrink-0 items-center self-end lg:absolute lg:top-0 lg:right-gutter lg:h-navbar">
                    <Button asChild variant="outline" size="sm" data-dither-clear>
                        <Link href="/projects">
                            <ArrowLeftIcon data-icon="inline-start" />
                            All projects
                        </Link>
                    </Button>
                </div>

                <div className="@container flex shrink-0 flex-col gap-section">
                    <h1
                        // Beside the work the plate is one window high, so there a short window caps the title too.
                        className="[--title-cap:3.5rem] lg:[--title-cap:min(4.5rem,10svh)] font-display leading-none font-normal text-balance wrap-anywhere"
                        style={{ fontSize: titleSize(title) }}
                    >
                        {title}
                    </h1>
                    {project.summary && (
                        <p className="max-w-[45ch] text-lg leading-snug text-pretty lg:text-xl">
                            {project.summary}
                        </p>
                    )}
                    {(category || date) && (
                        <div className="flex flex-wrap gap-inline">
                            {category && <Badge variant="outline" className="bg-card">{category.title}</Badge>}
                            {date && <Badge variant="outline" className="bg-card">{date}</Badge>}
                        </div>
                    )}
                </div>

                {/* In this column, so that from `lg` up the photo fills what the text leaves of the window's height. */}
                <ProjectWatermark image={project.image} category={project.category} />

                {(lead.length > 0 || links.length > 0) && (
                    <div className="flex shrink-0 flex-col gap-section lg:mt-auto">
                        {lead.length > 0 && (
                            // Ruled from edge to edge of the plate, with its text on the title's edge.
                            <SpecList className="-mx-gutter border-y [--label-column:6.5rem] [--spec-inset:var(--spacing-gutter)] max-lg:hidden">
                                {lead}
                            </SpecList>
                        )}
                        {links.length > 0 && (
                            <ul className="flex flex-wrap gap-cluster">
                                {links.map(({ key, href, label, detail, icon: LinkIcon }, index) => (
                                    <li key={key} className="max-w-full">
                                        <Button
                                            asChild
                                            size="lg"
                                            variant={index === 0 ? "default" : "outline"}
                                            className="max-w-full"
                                        >
                                            <a href={href} target="_blank" rel="noopener noreferrer">
                                                <span className="truncate">{label}</span>
                                                {detail && (
                                                    <span className="text-xs text-muted-foreground tabular-nums">
                                                        {detail}
                                                    </span>
                                                )}
                                                <LinkIcon data-icon="inline-end" />
                                            </a>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </div>

            {next && (
                <div className="hidden shrink-0 p-gutter pt-0 lg:tall:block">
                    <NextProject project={next} />
                </div>
            )}
        </header>
    );
}
