type Dated = {
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean | null;
};

const MONTHS = 12;
const QUARTERS = 4;

/** Position of a `YYYY-MM-DD` date in years, to the month. Read as text, so no time zone can shift it. */
function monthPosition(date: string | null, edge: "start" | "end") {
    const match = date?.match(/^(\d{4})-(\d{2})/);
    if (!match) return null;
    const month = Number(match[2]) - (edge === "start" ? 1 : 0);
    return Number(match[1]) + month / MONTHS;
}

/** Whether an entry is over: its end date has passed and it isn't marked as ongoing. */
export const hasEnded = ({ endDate, isCurrent }: Omit<Dated, "startDate">, now: Date) =>
    !isCurrent && endDate !== null && endDate < now.toISOString().slice(0, 10);

/**
 * Places dated entries on one scale that starts with the first year and ends today, or with the last
 * entry when nothing is ongoing. Entries without a start date can't be placed and are left out.
 */
export function createTimeline<Entry extends Dated>(entries: Entry[], now: Date) {
    const today = now.getUTCFullYear() + (now.getUTCMonth() + now.getUTCDate() / 31) / MONTHS;
    const spans = entries.flatMap((entry) => {
        const start = monthPosition(entry.startDate, "start");
        if (start === null) return [];
        const ended = hasEnded(entry, now) ? monthPosition(entry.endDate, "end") : null;
        // An entry that ended this month would reach past today, to the end of the month.
        const end = Math.max(start, Math.min(ended ?? today, today));
        return [{ entry, start, end, ongoing: ended === null }];
    });
    if (spans.length === 0) return null;

    const ongoing = spans.some((span) => span.ongoing);
    const from = Math.floor(Math.min(...spans.map((span) => span.start)));
    const lastEnd = Math.max(...spans.map((span) => span.end));
    const to = ongoing ? lastEnd : Math.ceil(lastEnd);
    const length = Math.max(to - from, 1 / MONTHS);
    const percent = (years: number) => (years / length) * 100;

    const marks = [];
    for (let quarter = 0; quarter / QUARTERS < length; quarter++) {
        const year = from + quarter / QUARTERS;
        marks.push({
            year,
            left: percent(year - from),
            startsYear: quarter % QUARTERS === 0,
            /** Years until the end, which has a label of its own. */
            remaining: to - year,
        });
    }

    return {
        /** One for each quarter, with its position in percent. */
        marks,
        endLabel: ongoing ? "Now" : String(to),
        entries: spans.map(({ entry, start, end, ongoing }) => ({
            ...entry,
            ongoing,
            left: percent(start - from),
            width: percent(end - start),
            period: formatPeriod(entry),
        })),
    };
}

/** A known end is written out, also when it is still ahead. */
function formatPeriod({ startDate, endDate, isCurrent }: Dated) {
    const start = startDate?.slice(0, 4);
    const end = isCurrent || !endDate ? "Now" : endDate.slice(0, 4);
    return start === end ? start : `${start} – ${end}`;
}

/** Joins neighbours with the same key into groups, in order. */
export function groupNeighbours<Item>(items: Item[], keyOf: (item: Item) => string | null) {
    const groups: { key: string | null; items: Item[] }[] = [];
    for (const item of items) {
        const key = keyOf(item);
        const last = groups.at(-1);
        if (last && last.key === key) last.items.push(item);
        else groups.push({ key, items: [item] });
    }
    return groups;
}
