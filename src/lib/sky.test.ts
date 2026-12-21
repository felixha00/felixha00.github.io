import { expect, test } from "vitest";
import { calcSolarElevation, getMoonPhase, nextSolstice } from "./sky";

test("names the next solstice for the hemisphere", () => {
    const next = nextSolstice(new Date("2026-03-01T00:00:00Z"), true);
    expect(next.name).toBe("Summer Solstice");
    expect(next.date.toISOString().slice(0, 10)).toBe("2026-06-21");
    expect(nextSolstice(new Date("2026-03-01T00:00:00Z"), false).name).toBe("Winter Solstice");
    expect(nextSolstice(new Date("2026-12-25T00:00:00Z"), true).date.getUTCFullYear()).toBe(2027);
});

test("puts the sun overhead at an equinox noon on the equator, and below the horizon at night", () => {
    expect(calcSolarElevation(0, 0, new Date("2026-03-20T12:00:00Z"))).toBeGreaterThan(87);
    expect(calcSolarElevation(43.65, -79.38, new Date("2026-12-21T05:00:00Z"))).toBeLessThan(0);
});

test("knows a full and a new moon", () => {
    // The total solar eclipse of 2024-04-08 and the total lunar eclipse of 2025-03-14.
    expect(getMoonPhase(new Date("2024-04-08T18:20:00Z")).phaseName).toBe("New Moon");
    expect(getMoonPhase(new Date("2025-03-14T06:58:00Z")).phaseName).toBe("Full Moon");
});
