import { expect, test } from "vitest";
import { playableSourceRule } from "./videoSource";

test.each([undefined, {}, { url: "https://vimeo.com/123" }, { url: "https://loom.com/share/a", file: {} }])(
    "accepts %j",
    (value) => expect(playableSourceRule(value)).toBe(true)
);

test.each(["https://loom.com/share/a", "https://vimeo.com/showcase/123"])("refuses %s", (url) =>
    expect(playableSourceRule({ url })).toMatchObject({ path: ["url"] })
);
