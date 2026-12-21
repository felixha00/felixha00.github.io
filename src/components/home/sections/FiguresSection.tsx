import { DitherHover } from "@/components/common/DitherHover";
import { cn } from "@/lib/utils";
import { LinkArrow, SectionLink, TEXT_LINK } from "./SectionLink";
import { SHEET_NAME, SHEET_ROW } from "./sheet";
import type { SectionOf } from "./types";

type FigureGroup = NonNullable<SectionOf<"figuresSection">["groups"]>[number];
type FigureValue = NonNullable<FigureGroup["figures"]>[number];

/**
 * The value is trimmed to its baseline, so that labels keep one distance from it at every size and
 * line up wherever the values do.
 */
function Figure({ figure, className }: { figure: FigureValue; className: string }) {
    return (
        <div className="flex min-w-0 flex-col gap-stack">
            <dt className="text-sm text-muted-foreground">{figure.label}</dt>
            <dd className={cn("order-first font-display tracking-tight wrap-anywhere tabular-nums [text-box:trim-end_cap_alphabetic]", className, "leading-none")}>{figure.value}</dd>
        </div>
    );
}

/**
 * Plain text links, so that the figures stay the strongest thing in the row. The padding that makes
 * them easier to press is taken back from the space around the list.
 */
function Sources({ links }: { links: FigureGroup["links"] }) {
    if (!links?.length) return null;
    return (
        <ul className="-my-inline flex flex-wrap gap-x-section text-sm">
            {links.map(({ _key, label, url }) => url && (
                <li key={_key}>
                    <SectionLink
                        href={url}
                        className={cn(TEXT_LINK, "inline-flex items-center gap-compact py-inline text-muted-foreground hover:text-foreground")}
                    >
                        {label}
                        <LinkArrow href={url} className="size-3.5 shrink-0" />
                    </SectionLink>
                </li>
            ))}
        </ul>
    );
}

/**
 * What each project achieved. A project's first figure leads its row and the others support it. The
 * first project is the headline, so its lead figure is the largest thing on the sheet. Everything
 * beside a lead figure sits on its baseline.
 */
export function FiguresSection({ section }: { section: SectionOf<"figuresSection"> }) {
    return (
        <ul className="divide-y">
            {section.groups?.map((group, index) => {
                const [lead, ...others] = group.figures ?? [];
                const headline = index === 0;
                return (
                    <li key={group._key} className={cn(SHEET_ROW, "relative isolate")}>
                        <DitherHover />
                        <div className={cn(SHEET_NAME, "flex flex-col gap-cluster pt-gutter lg:pb-gutter")}>
                            <h3 className="font-display text-xl leading-tight">{group.title}</h3>
                            {group.detail && (
                                <p className="max-w-prose text-sm text-pretty text-muted-foreground">
                                    {group.detail}
                                </p>
                            )}
                        </div>
                        <div
                            className={cn(
                                "grid gap-x-section gap-y-columns p-gutter max-lg:pt-columns md:grid-cols-2 md:items-baseline lg:col-span-4",
                                headline && "lg:pb-panel"
                            )}
                        >
                            <dl>
                                {lead && (
                                    <Figure
                                        figure={lead}
                                        className={
                                            headline
                                                ? "text-4xl min-[360px]:text-5xl xl:text-7xl"
                                                : "text-4xl"
                                        }
                                    />
                                )}
                            </dl>
                            <div className="flex flex-col gap-columns">
                                {others.length > 0 && (
                                    <dl className="grid grid-cols-2 gap-section">
                                        {others.map((figure) => (
                                            <Figure
                                                key={figure._key}
                                                figure={figure}
                                                className="text-3xl"
                                            />
                                        ))}
                                    </dl>
                                )}
                                <Sources links={group.links} />
                            </div>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
