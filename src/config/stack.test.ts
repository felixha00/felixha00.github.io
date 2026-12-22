import { expect, test } from "vitest";
import { findStackName, spellStack } from "./stack";

test.each([
    ["photoshop", "Photoshop"],
    ["Typescript", "TypeScript"],
    ["TailwindCSS", "Tailwind CSS"],
    ["nextjs", "Next.js"],
    ["Sanity.io", "Sanity"],
    ["C", "C"],
    ["C++", undefined],
    ["C#", undefined],
])("%j is listed as %j", (name, expected) => expect(findStackName(name)).toBe(expected));

test("a stack keeps its order and unlisted names, and shows each name once", () =>
    expect(spellStack(["react", "Zig", "tailwind", "TailwindCSS"])).toEqual(["React", "Zig", "Tailwind CSS"]));
