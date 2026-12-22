import type { ReactNode } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { DitherHover } from "@/components/common/DitherHover";
import { Publication } from "@/components/common/Publication";
import { RoleKeycap } from "@/components/common/RoleKeycap";
import { isRole, mentionKindTitle, roleTitle } from "@/config/taxonomy";
import { titleCase } from "@/lib/title-case";
import { cn } from "@/lib/utils";
import type { Project } from "@/sanity/lib/content";
import { WorkCard } from "./WorkCard";

/** The padding of a cell of the plate. */
const CELL = "px-card py-stack";

/**
 * One ruled row of the plate: its label in the first column, the value in the second. A value of `links`
 * carries its own hover and padding on each link, in place of the row's.
 */
function Spec({ label, links, children }: { label: string; links?: boolean; children: ReactNode }) {
    return (
        <div className="relative isolate grid sm:col-span-2 sm:grid-cols-subgrid sm:items-baseline">
            {!links && <DitherHover />}
            <dt
                className={cn(
                    CELL,
                    "font-mono text-xs uppercase tracking-widest text-muted-foreground max-sm:pb-0"
                )}
            >
                {label}
            </dt>
            <dd className={cn("min-w-0 text-base", !links && [CELL, "max-sm:pt-compact"])}>{children}</dd>
        </div>
    );
}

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
 * The project's facts on one plate, like the spec plate on a piece of equipment: a ruled row per fact,
 * the outcome first. Facts without a value are left out, and so is the plate when none has one.
 */
export function SpecSheet({ project }: { project: Project }) {
    const roles = project.roles?.filter(isRole) ?? [];
    const rows = [
        project.outcome && (
            <Spec key="outcome" label="Outcome">
                <span className="block font-display text-3xl leading-tight text-balance md:text-4xl">
                    {project.outcome}
                </span>
            </Spec>
        ),
        roles.length > 0 && (
            <Spec key="role" label="Role">
                <ul className="flex flex-wrap gap-x-section gap-y-cluster">
                    {roles.map((role) => (
                        <li key={role} className="inline-flex items-baseline gap-inline">
                            {/* Off the baseline, so the row aligns to the role's name and not to the key. */}
                            <span className="inline-flex self-center">
                                <RoleKeycap role={role} aria-hidden />
                            </span>
                            {roleTitle(role)}
                        </li>
                    ))}
                </ul>
            </Spec>
        ),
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

    if (rows.length === 0) return null;

    return (
        <WorkCard className="gap-0 py-0">
            {/* The column rule is drawn on the list, so each row can still sit its label on the value's baseline. */}
            <dl className="grid divide-y sm:grid-cols-[var(--label-column)_minmax(0,1fr)] sm:bg-[linear-gradient(var(--border),var(--border))] sm:bg-size-[1px_100%] sm:bg-position-[var(--label-column)_0] sm:bg-no-repeat [--label-column:9rem]">
                {rows}
            </dl>
        </WorkCard>
    );
}
