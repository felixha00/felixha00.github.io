import { expect, test } from "vitest";
import { homeJsonLd } from "./structured-data";

const job = (company: string, over: boolean) => ({ kind: "work" as const, company, role: `${company} role`, endDate: over ? "2022-01-01" : null, isCurrent: !over });

test("claims only marked accounts and current employers", () => {
    const graph = homeJsonLd([
        {
            _type: "linksSection",
            links: [
                { url: "https://github.com/x", isProfile: true },
                { url: "https://shop.example", isProfile: false },
                { url: "/projects", isProfile: true },
            ],
        },
        {
            _type: "timelineSection",
            entries: [job("Old", true), job("New", false), job("New", false), { kind: "education", company: "School", role: "BSc", endDate: "2023-04-01", isCurrent: false }],
        },
    ], "2026-06-01T00:00:00Z", new Date("2026-07-01"))["@graph"];
    expect(graph.find((node) => node["@type"] === "Person")).toMatchObject({
        sameAs: ["https://github.com/x"],
        jobTitle: ["New role"],
        worksFor: [{ name: "New" }],
        alumniOf: [{ name: "School" }],
    });
});
