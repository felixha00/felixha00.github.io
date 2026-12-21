import { CaretDownIcon } from "@phosphor-icons/react/ssr";
import { Fragment } from "react";
import { mentionKindTitle } from "@/config/taxonomy";
import { cn } from "@/lib/utils";
import { LinkRow } from "./LinkRow";
import { PressableRow, ROW_QUIET } from "./PressableRow";
import type { SectionOf } from "./types";

type ProjectMentions = SectionOf<"mentionsSection">["mentions"][number];
type Mention = NonNullable<ProjectMentions["mentions"]>[number] & Pick<ProjectMentions, "project">;

/** Mentions shown before the rest folds away. */
const SHOWN = 5;

/** Lets a name written as one word, like "TheGentlemanWake", wrap between its words. */
function Publication({ name }: { name: Mention["publication"] }) {
    return name?.split(/(?<=\p{Ll})(?=\p{Lu})/u).map((word, index) => (
        <Fragment key={index}>
            {index > 0 && <wbr />}
            {word}
        </Fragment>
    ));
}

function MentionList({ mentions, className }: { mentions: Mention[]; className?: string }) {
    return (
        <ul className={cn("divide-y", className)}>
            {mentions.map(({ _key, publication, title, kind, url, project }) => url && (
                <li key={_key}>
                    <LinkRow href={url} name={<Publication name={publication} />}>
                        <span className="block text-pretty xl:col-span-2">{title}</span>
                        {/* One line under the title, or a column each where there is room. */}
                        <span className={cn(ROW_QUIET, "block xl:contents")}>
                            <span>{mentionKindTitle(kind)}</span>
                            {kind && project && <span className="xl:hidden"> · </span>}
                            <span className="xl:col-start-4">{project}</span>
                        </span>
                    </LinkRow>
                </li>
            ))}
        </ul>
    );
}

/**
 * What others published about the projects, collected from the projects themselves. A long list folds
 * after the first few, and the fold names the publications it hides.
 */
export function MentionsSection({ section }: { section: SectionOf<"mentionsSection"> }) {
    const all = section.mentions.flatMap(({ project, mentions }) =>
        (mentions ?? []).map((mention) => ({ ...mention, project }))
    );
    // A fold is a row itself, so hiding a single mention would save nothing.
    const shown = all.length > SHOWN + 1 ? all.slice(0, SHOWN) : all;
    const folded = all.slice(shown.length);
    const publications = [...new Set(folded.map(({ publication }) => publication))].join(", ");

    return (
        <>
            <MentionList mentions={shown} />
            {folded.length > 0 && (
                <details className="group/fold border-t">
                    <PressableRow
                        as="summary"
                        className="cursor-pointer [&::-webkit-details-marker]:hidden"
                        name={
                            <>
                                <span className="group-open/fold:hidden">Show {folded.length} more</span>
                                <span className="hidden group-open/fold:inline">Show fewer</span>
                            </>
                        }
                        icon={<CaretDownIcon className="size-5 transition-transform duration-200 group-open/fold:rotate-180 motion-reduce:transition-none" />}
                    >
                        <span className={cn(ROW_QUIET, "block truncate group-open/fold:invisible")}>
                            {publications}
                        </span>
                    </PressableRow>
                    <MentionList mentions={folded} className="border-t" />
                </details>
            )}
        </>
    );
}
