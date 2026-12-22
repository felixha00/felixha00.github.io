import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { DitherHover } from "@/components/common/DitherHover";
import { Publication } from "@/components/common/Publication";
import { mentionKindTitle } from "@/config/taxonomy";
import { titleCase } from "@/lib/title-case";
import { cn } from "@/lib/utils";
import type { Project } from "@/sanity/lib/content";
import { leadSpecs } from "./LeadSpecs";
import { CELL, Spec, SpecList } from "./Spec";
import { WorkCard } from "./WorkCard";

/** Names in a line, set apart by slashes like the path in the ruler rail. Each slash ends a name, so no line starts with one. */
function Names({ values, prefix = "" }: { values: string[]; prefix?: string }) {
    return (
        <ul className="flex flex-wrap gap-x-cluster gap-y-compact">
            {values.map((value, index) => (
                <li key={value} className="flex gap-x-cluster">
                    <span>
                        {prefix}
                        {value}
                    </span>
                    {index < values.length - 1 && (
                        <span aria-hidden className="text-muted-foreground/60">
                            /
                        </span>
                    )}
                </li>
            ))}
        </ul>
    );
}

function Mentions({ mentions }: { mentions: NonNullable<Project["mentions"]> }) {
    return (
        <ul className="divide-y">
            {mentions.map(({ _key, publication, title, kind, url }) => (
                <li key={_key}>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                            CELL,
                            "group/mention relative isolate flex items-center gap-section outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                        )}
                    >
                        <DitherHover />
                        <span className="min-w-0 flex-1">
                            <span className="block font-display text-xl leading-tight">
                                <Publication name={publication} url={url} />
                            </span>
                            <span className="block text-sm text-pretty text-muted-foreground transition-colors group-hover/mention:text-foreground">
                                {titleCase(title)}
                            </span>
                        </span>
                        <span className="text-sm text-muted-foreground">{mentionKindTitle(kind)}</span>
                        <ArrowUpRightIcon className="size-4 shrink-0 transition-transform group-hover/mention:translate-x-0.5" />
                    </a>
                </li>
            ))}
        </ul>
    );
}

/**
 * The project's facts on one plate, like the spec plate on a piece of equipment: a ruled row per fact.
 * Below `lg` the lead facts come first; beside the work the nameplate has them. Facts without a value
 * are left out, and so is the plate when none has one.
 */
export function SpecSheet({ project }: { project: Project }) {
    const lead = leadSpecs(project, "lg:hidden");
    const rest = [
        project.for?.name && (
            <Spec key="for" label="Made for">
                {project.for.name}
            </Spec>
        ),
        project.stack?.length && (
            <Spec key="stack" label="Stack">
                <Names values={project.stack} />
            </Spec>
        ),
        project.tags?.length && (
            <Spec key="tags" label="Tags">
                <Names values={project.tags} prefix="#" />
            </Spec>
        ),
        project.mentions?.length && (
            <Spec key="mentions" label="Seen in" links>
                <Mentions mentions={project.mentions} />
            </Spec>
        ),
    ].filter(Boolean);

    if (lead.length + rest.length === 0) return null;

    return (
        <WorkCard className={cn("gap-0 py-0", rest.length === 0 && "lg:hidden")}>
            <SpecList>
                {lead}
                {rest}
            </SpecList>
        </WorkCard>
    );
}
