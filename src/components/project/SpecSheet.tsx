import type { ReactNode } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Publication } from "@/components/common/Publication";
import { RoleKeycap } from "@/components/common/RoleKeycap";
import { isRole, mentionKindTitle, roleTitle } from "@/config/taxonomy";
import { titleCase } from "@/lib/title-case";
import { cn } from "@/lib/utils";
import type { Project } from "@/sanity/lib/content";

function Spec({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
    return (
        <Card className={cn("grow gap-cluster", className)}>
            {/* Straight in the card, because a list only allows one element around a label and its value. */}
            <dt className="px-card font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {label}
            </dt>
            <dd className="px-card text-base">{children}</dd>
        </Card>
    );
}

function Tags({ values, prefix = "" }: { values: string[]; prefix?: string }) {
    return (
        <ul className="flex flex-wrap gap-inline">
            {values.map((value) => (
                <li key={value}>
                    <Badge variant="secondary">
                        {prefix}
                        {value}
                    </Badge>
                </li>
            ))}
        </ul>
    );
}

function Mentions({ mentions }: { mentions: NonNullable<Project["mentions"]> }) {
    return (
        <ul className="-my-cluster divide-y">
            {mentions.map(({ _key, publication, title, kind, url }) => (
                <li key={_key}>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/mention flex items-center gap-section rounded-xs py-stack outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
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

/** The project's facts as cards. Facts without a value are left out, and the rest grow to fill the row. */
export function SpecSheet({ project }: { project: Project }) {
    const roles = project.roles?.filter(isRole) ?? [];

    return (
        <dl className="flex flex-wrap gap-section">
            {project.outcome && (
                <Spec label="Outcome" className="basis-full">
                    <span className="font-display text-3xl leading-tight text-balance md:text-4xl">
                        {project.outcome}
                    </span>
                </Spec>
            )}
            {roles.length > 0 && (
                <Spec label="Role" className="basis-56">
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
            )}
            {project.for?.name && <Spec label="Made for" className="basis-32">{project.for.name}</Spec>}
            {project.stack?.length ? (
                <Spec label="Stack" className="basis-56">
                    <Tags values={project.stack} />
                </Spec>
            ) : null}
            {project.tags?.length ? (
                <Spec label="Tags" className="basis-56">
                    <Tags values={project.tags} prefix="#" />
                </Spec>
            ) : null}
            {project.mentions?.length ? (
                <Spec label="Seen in" className="basis-full">
                    <Mentions mentions={project.mentions} />
                </Spec>
            ) : null}
        </dl>
    );
}
