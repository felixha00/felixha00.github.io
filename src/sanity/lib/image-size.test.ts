import { expect, test } from "vitest";
import { cropFocus } from "./image-size";

test("finds the subject within the crop", () => {
    expect(cropFocus({ hotspot: { x: 0.75, y: 0.2 }, crop: { left: 0.5, right: 0, top: 0, bottom: 0.5 } })).toEqual({ x: 0.5, y: 0.4 });
    expect(cropFocus({ hotspot: { x: 0.1, y: 0.5 }, crop: { left: 0.5 } })).toEqual({ x: 0, y: 0.5 });
    expect(cropFocus({ hotspot: { x: 0.3, y: 0.6 } })).toEqual({ x: 0.3, y: 0.6 });
    expect(cropFocus({})).toBeUndefined();
});
