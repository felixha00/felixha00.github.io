import { expect, test } from "vitest";
import { projectDescription } from "./page-metadata";

test("adds the outcome and the roles to a project's summary", () => {
    expect(projectDescription({ summary: "A deck of cards", outcome: "Sold Out", roles: ["maker", "designer", "engineer"] }))
        .toBe("A deck of cards. Sold Out. Felix Ha: designer, engineer and maker.");
});

test("leaves out what is missing or would be cut off", () => {
    const summary = `${"a".repeat(140)}.`;
    expect(projectDescription({ summary, outcome: "Sold Out", roles: ["designer"] })).toBe(`${summary} Sold Out.`);
    expect(projectDescription({ summary: null, outcome: null, roles: null })).toBeUndefined();
});
