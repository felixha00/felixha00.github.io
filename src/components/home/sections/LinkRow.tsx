import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LinkArrow, SectionLink } from "./SectionLink";
import { SHEET_NAME, SHEET_ROW } from "./sheet";

/** Text in a `LinkRow` that is quieter than its name, before and after the row inverts. */
export const LINK_ROW_QUIET =
    "text-muted-foreground transition-colors duration-200 group-hover/link:text-background/70 group-focus-visible/link:text-background/70 group-active/link:text-background/70";

/** The first cell of a row in a list of links. */
export function RowName({ children }: { children: ReactNode }) {
    return <span className={cn(SHEET_NAME, "font-display text-xl leading-tight lg:py-gutter")}>{children}</span>;
}

/** A row of the sheet that is one link. Inverts to ink like the hero's category cards, for the keyboard too. */
export function LinkRow({ href, name, children }: { href: string; name: ReactNode; children: ReactNode }) {
    return (
        <SectionLink
            href={href}
            className={cn(SHEET_ROW, "group/link max-lg:grid-cols-[1fr_auto] max-lg:py-gutter outline-none transition-colors duration-200 hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background active:bg-foreground active:text-background")}
        >
            <RowName>{name}</RowName>
            <span className="contents lg:col-span-4 lg:flex lg:min-w-0 lg:items-center lg:justify-between lg:gap-section lg:px-gutter">
                <span className="min-w-0 max-lg:row-start-2 max-lg:px-gutter lg:flex-1">{children}</span>
                <LinkArrow href={href} className="size-5 shrink-0 transition-transform duration-200 group-hover/link:translate-x-0.5 group-focus-visible/link:translate-x-0.5 group-active/link:translate-x-0.5 max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1 max-lg:mr-gutter max-lg:self-center" />
            </span>
        </SectionLink>
    );
}
