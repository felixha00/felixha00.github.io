import { expect, test } from "vitest";
import { titleCase } from "./title-case";

test.each([
    ["Seen in", "Seen In"],
    ["Award nominations", "Award Nominations"],
    ["7 Questions with Felix Ha of PRESCRIPTION Playing Cards", "7 Questions with Felix Ha of PRESCRIPTION Playing Cards"],
    ["the best of 2019: a review", "The Best of 2019: A Review"],
    ["why “small” keyboards (still) matter", "Why “Small” Keyboards (Still) Matter"],
    ["an iPhone app, made with keybin.app", "An iPhone App, Made with keybin.app"],
    ["élan in the 3rd  round", "Élan in the 3rd  Round"],
    ["", ""],
    [null, null],
])("%j becomes %j", (title, expected) => expect(titleCase(title)).toBe(expected));
