import type { ReactNode } from "react";
import { PressableRow } from "./PressableRow";
import { LinkArrow, SectionLink } from "./SectionLink";

/** A row of the sheet that is one link. */
export function LinkRow({ href, name, children }: { href: string; name: ReactNode; children: ReactNode }) {
    return (
        <PressableRow
            as={SectionLink}
            href={href}
            name={name}
            icon={<LinkArrow href={href} className="size-5 transition-transform duration-200 group-hover/row:translate-x-0.5 group-focus-visible/row:translate-x-0.5 group-active/row:translate-x-0.5" />}
        >
            {children}
        </PressableRow>
    );
}
