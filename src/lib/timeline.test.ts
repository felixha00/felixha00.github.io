import { expect, test } from "vitest";
import { createTimeline, groupNeighbours, hasEnded } from "./timeline";

const now = new Date("2026-07-01T00:00:00Z");
const entry = (startDate: string | null, endDate: string | null, isCurrent = false) => ({ startDate, endDate, isCurrent });

test("treats an entry as over only once its end date has passed, without an ongoing mark", () => {
    expect(hasEnded(entry(null, "2022-08-01"), now)).toBe(true);
    expect(hasEnded(entry(null, "2022-08-01", true), now)).toBe(false);
    expect(hasEnded(entry(null, null), now)).toBe(false);
    expect(hasEnded(entry(null, "2027-06-01"), now)).toBe(false);
});

test("places entries to scale and leaves out those without a start", () => {
    const timeline = createTimeline([entry("2020-01-01", "2021-12-01"), entry("2022-01-01", "2023-12-01"), entry(null, null)], now)!;
    expect(timeline.endLabel).toBe("2024");
    expect(timeline.entries.map(({ left, width, period }) => [left, width, period])).toEqual([
        [0, 50, "2020 – 2021"],
        [50, 50, "2022 – 2023"],
    ]);
    expect(createTimeline([entry(null, null)], now)).toBeNull();
});

test("runs ongoing entries up to today", () => {
    const { entries, endLabel } = createTimeline([entry("2025-01-01", null, true)], now)!;
    expect(endLabel).toBe("Now");
    expect(entries[0]).toMatchObject({ left: 0, width: 100, period: "2025 – Now" });
});

test("draws an entry that ends later up to today, and still names its last year", () => {
    const { entries, endLabel } = createTimeline([entry("2025-01-01", "2027-06-01"), entry("2025-01-01", null, true)], now)!;
    expect(endLabel).toBe("Now");
    expect(entries.map(({ width, period }) => [width, period])).toEqual([[100, "2025 – 2027"], [100, "2025 – Now"]]);
});

test("groups only neighbours", () => {
    expect(groupNeighbours(["a", "a", "b", "a"], (x) => x).map(({ items }) => items.length)).toEqual([2, 1, 1]);
});
