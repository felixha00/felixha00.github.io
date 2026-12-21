import { expect, test } from "vitest";
import { clockIn, computeOffsetMinutes, dayFraction, formatClockHHMM, formatOffsetDelta } from "./local-time";

const midnight = new Date("2026-12-21T05:00:00Z");

test("starts the day at 0 hours", () => {
    expect(clockIn("America/Toronto", midnight)).toEqual({ h: 0, m: 0, s: 0 });
    expect(formatClockHHMM("America/Toronto", midnight)).toBe("00:00");
    expect(dayFraction("America/Toronto", midnight)).toBe(0);
    expect(dayFraction("America/Toronto", new Date("2026-12-21T17:00:00Z"))).toBe(0.5);
});

test("follows daylight saving and half-hour zones", () => {
    expect(computeOffsetMinutes("America/Toronto", midnight)).toBe(-300);
    expect(computeOffsetMinutes("America/Toronto", new Date("2026-07-01T00:00:00Z"))).toBe(-240);
    expect(computeOffsetMinutes("Asia/Kolkata", midnight)).toBe(330);
    expect(formatOffsetDelta(-630)).toBe("-10H30M");
});
