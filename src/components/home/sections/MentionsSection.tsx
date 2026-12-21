import { mentionKindTitle } from "@/config/taxonomy";
import { cn } from "@/lib/utils";
import { LINK_ROW_QUIET, LinkRow } from "./LinkRow";
import type { SectionOf } from "./types";

/** What others published about the projects, collected from the projects themselves. */
export function MentionsSection({ section }: { section: SectionOf<"mentionsSection"> }) {
    return (
        <ul className="divide-y">
            {section.mentions.flatMap(({ project, mentions }) =>
                mentions?.map(({ _key, publication, title, kind, url }) => url && (
                    <li key={_key}>
                        <LinkRow href={url} name={publication}>
                            <span className="block text-pretty">{title}</span>
                            <span className={cn(LINK_ROW_QUIET, "block text-sm")}>
                                {[mentionKindTitle(kind), project].filter(Boolean).join(" · ")}
                            </span>
                        </LinkRow>
                    </li>
                ))
            )}
        </ul>
    );
}
