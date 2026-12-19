import { cn } from "@/lib/utils";
import { LinkArrow, SectionLink } from "./SectionLink";
import { SHEET_NAME, SHEET_ROW } from "./sheet";
import type { SectionOf } from "./types";

/** `https://www.example.com/me/` -> `example.com/me` */
const shortAddress = (url: string) => url.replace(/^(?:https?:\/\/(?:www\.)?|mailto:)/, "").replace(/\/$/, "");

export function LinksSection({ section }: { section: SectionOf<"linksSection"> }) {
    return (
        <ul className="divide-y">
            {section.links?.map(({ _key, label, url }) => {
                if (!url) return null;
                return (
                    <li key={_key}>
                        {/* Inverts to ink like the hero's category cards, for the keyboard too. */}
                        <SectionLink
                            href={url}
                            className={cn(SHEET_ROW, "group/link max-lg:grid-cols-[1fr_auto] max-lg:py-gutter outline-none transition-colors duration-200 hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background active:bg-foreground active:text-background")}
                        >
                            <span className={cn(SHEET_NAME, "font-display text-xl leading-tight lg:py-gutter")}>{label}</span>
                            <span className="contents lg:col-span-4 lg:flex lg:min-w-0 lg:items-center lg:justify-between lg:gap-section lg:px-gutter">
                                <span className="truncate font-mono text-sm text-muted-foreground transition-colors duration-200 group-hover/link:text-background/70 group-focus-visible/link:text-background/70 group-active/link:text-background/70 max-lg:row-start-2 max-lg:px-gutter">
                                    {shortAddress(url)}
                                </span>
                                <LinkArrow href={url} className="size-5 shrink-0 transition-transform duration-200 group-hover/link:translate-x-0.5 group-focus-visible/link:translate-x-0.5 group-active/link:translate-x-0.5 max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1 max-lg:mr-gutter max-lg:self-center" />
                            </span>
                        </SectionLink>
                    </li>
                );
            })}
        </ul>
    );
}
