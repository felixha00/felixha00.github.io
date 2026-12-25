import type { ReactNode } from "react";
import { titleCase } from "@/lib/title-case";
import { SectionIcon } from "./SectionIcon";
import type { HomeSection } from "./types";

/**
 * A section of the sheet below the hero: a ruled band with its name, then its content at full width.
 * The space above the name is larger than below it, so the band closes what came before and belongs to
 * what follows. Rows of content put their own name in the first of the `SHEET_ROW` columns.
 */
export function SheetSection({
    section,
    action,
    children,
}: {
    section: HomeSection;
    action?: ReactNode;
    children: ReactNode;
}) {
    const id = `section-${section._key}`;

    return (
        <section aria-labelledby={id} className="border-b">
            <div className="lit-edge isolate flex items-baseline gap-stack overflow-hidden border-b bg-muted/50 px-gutter pt-section-break pb-section">
                <h2 id={id} className="min-w-0 font-display text-3xl leading-none text-balance md:text-4xl xl:text-5xl">
                    {titleCase(section.title)}
                </h2>
                {action && <div className="-my-cluster ml-auto shrink-0">{action}</div>}
                <SectionIcon type={section._type} />
            </div>
            {children}
        </section>
    );
}
