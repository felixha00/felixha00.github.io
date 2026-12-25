import { Fragment } from "react";
import { DitherHover } from "@/components/common/DitherHover";
import { createTimeline, groupNeighbours } from "@/lib/timeline";
import { cn } from "@/lib/utils";
import { SHEET_NAME, SHEET_NAME_TEXT, SHEET_ROW } from "./sheet";
import type { SectionOf } from "./types";

const TRACK = "relative mx-gutter lg:col-span-4";

// In years. A label closer to the end than this runs into the one there: always, or on a narrow ruler.
const LABEL_CLEARANCE = 0.6;
const LABEL_CLEARANCE_NARROW = 1;

/** Whether any entry has the start date it needs to be placed on the ruler. */
export const hasPlaceableEntry = ({ entries }: SectionOf<"timelineSection">) =>
    Boolean(entries?.some((entry) => entry.startDate));

type Timeline = NonNullable<
    ReturnType<typeof createTimeline<NonNullable<SectionOf<"timelineSection">["entries"]>[number]>>
>;

type Marks = { marks: Timeline["marks"] };

/**
 * Stays below the navbar while its entries scroll past, so the years can always be read. Its backdrop
 * reaches up behind the navbar, which is see-through, to hide the entries there too.
 */
function Ruler({ marks, endLabel }: Marks & { endLabel: string }) {
    const labels = marks.filter(({ startsYear, remaining }) => startsYear && remaining >= LABEL_CLEARANCE);

    return (
        <div aria-hidden className={cn(SHEET_ROW, "sticky top-navbar z-10 border-b bg-background before:absolute before:inset-x-0 before:bottom-full before:h-navbar before:bg-background")}>
            <div className={cn(SHEET_NAME, "max-lg:hidden")} />
            <div className={cn(TRACK, "h-12 font-mono text-2xs tabular-nums")}>
                {/* Tall and bright where a year starts, short and faint for the quarters. */}
                {marks.map(({ year, left, startsYear }) => (
                    <span
                        key={year}
                        style={{ left: `${left}%` }}
                        className={cn(
                            "absolute bottom-0 w-px",
                            startsYear ? "h-3.5 bg-foreground" : "h-1.5 bg-muted-foreground/60"
                        )}
                    />
                ))}
                {labels.map(({ year, left, remaining }) => (
                    <span
                        key={year}
                        style={{ left: `${left}%` }}
                        className={cn(
                            "absolute top-stack text-muted-foreground",
                            remaining < LABEL_CLEARANCE_NARROW && "max-md:hidden"
                        )}
                    >
                        {/* A year is too narrow for four digits on a phone. */}
                        <span className="max-sm:hidden">{Math.floor(year / 100)}</span>
                        {String(year).slice(-2)}
                    </span>
                ))}
                <span className="absolute top-stack right-0">{endLabel}</span>
            </div>
        </div>
    );
}

/** The ruler's years, carried down behind the bars. */
function YearLines({ marks }: Marks) {
    return (
        // Below `lg` text sits between the bars, so the lines fade out before they reach it.
        <div className="absolute inset-0 max-lg:mask-y-from-70%">
            {marks.map(({ year, left, startsYear }) => startsYear && (
                <span key={year} style={{ left: `${left}%` }} className="absolute inset-y-0 w-px bg-border" />
            ))}
        </div>
    );
}

/** One role, with a bar for each period in it. */
function Role({ role, periods, marks }: Marks & { role: string | null; periods: Timeline["entries"] }) {
    const inOrder = periods.toSorted((a, b) => a.left - b.left);
    const notes = inOrder.flatMap(({ note }) => note || []);

    return (
        <li className={SHEET_ROW}>
            <div className={cn(SHEET_NAME, "pt-cluster text-sm lg:py-stack")}>
                <p className="text-balance">{role}</p>
                <p className="mt-nudge text-xs text-muted-foreground">
                    <span className="font-mono tabular-nums">
                        {inOrder.map(({ _id, period }, index) => (
                            <Fragment key={_id}>
                                {index > 0 && ", "}
                                <span className="whitespace-nowrap">{period}</span>
                            </Fragment>
                        ))}
                    </span>
                    {notes.length > 0 && <> · <span className="inline-block">{notes.join(", ")}</span></>}
                </p>
            </div>
            <div aria-hidden className={cn(TRACK, "flex items-center py-section max-lg:my-cluster")}>
                <YearLines marks={marks} />
                <div className="relative h-3 w-full">
                    {inOrder.map((entry) => (
                        <div
                            key={entry._id}
                            className={cn(
                                "timeline-bar absolute inset-y-0",
                                entry.ongoing ? "bg-foreground" : "bg-(--timeline-past)"
                            )}
                            style={{ left: `${entry.left}%`, width: `${entry.width}%` }}
                        />
                    ))}
                </div>
            </div>
        </li>
    );
}

/** Work and education as bars on one ruler, a year to a mark, so overlaps and gaps show. */
export function TimelineSection({ section }: { section: SectionOf<"timelineSection"> }) {
    // The page is rebuilt every minute, so today's date here stays current.
    const timeline = createTimeline(section.entries ?? [], new Date());
    if (!timeline) return null;

    return (
        // Cuts off the ruler's backdrop, so it can't cover what is above this section.
        <div className="overflow-y-clip">
            <Ruler marks={timeline.marks} endLabel={timeline.endLabel} />
            <ul className="divide-y">
                {groupNeighbours(timeline.entries, (entry) => entry.company).map((group) => (
                    <li key={group.items[0]._id} className="timeline-group relative isolate">
                        <DitherHover />
                        <div className={SHEET_ROW}>
                            <h3 className={cn(SHEET_NAME, SHEET_NAME_TEXT, "pt-gutter")}>
                                {group.key}
                            </h3>
                            <div aria-hidden className={cn(TRACK, "max-lg:hidden")}>
                                <YearLines marks={timeline.marks} />
                            </div>
                        </div>
                        <ul>
                            {groupNeighbours(group.items, (entry) => entry.role).map((role) => (
                                <Role
                                    key={role.items[0]._id}
                                    role={role.key}
                                    periods={role.items}
                                    marks={timeline.marks}
                                />
                            ))}
                        </ul>
                    </li>
                ))}
            </ul>
        </div>
    );
}
