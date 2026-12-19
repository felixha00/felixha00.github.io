import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { isRole, RoleKeycap, roleTitle } from "@/components/common/RoleKeycap";
import { cn } from "@/lib/utils";
import type { PROJECT_QUERY_RESULT } from "../../../sanity.types";

type Project = NonNullable<PROJECT_QUERY_RESULT>;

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
        </dl>
    );
}
