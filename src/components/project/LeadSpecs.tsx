import { RoleKeycap } from "@/components/common/RoleKeycap";
import { isRole, roleTitle } from "@/config/taxonomy";
import type { Project } from "@/sanity/lib/content";
import { Spec } from "./Spec";

/**
 * The facts that lead, as rows of a `SpecList`: whether the project worked and what Felix did on it.
 * Beside the work they are on the nameplate; below `lg` they open the spec plate. `className` goes on each row.
 */
export function leadSpecs(project: Project, className?: string) {
    const roles = project.roles?.filter(isRole) ?? [];
    return [
        project.outcome && (
            <Spec key="outcome" label="Outcome" className={className}>
                {/* On the nameplate from `lg` up, which is narrower than the spec plate. */}
                <span className="block font-display text-3xl leading-tight text-balance md:text-4xl lg:text-2xl 2xl:text-3xl">
                    {project.outcome}
                </span>
            </Spec>
        ),
        roles.length > 0 && (
            <Spec key="role" label="Role" className={className}>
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
    ].filter(Boolean);
}
