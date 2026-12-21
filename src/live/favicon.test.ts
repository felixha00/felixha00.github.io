import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchFavicon } from "./favicon";

// Outside Next there is no cache to keep answers in.
vi.mock("next/cache", () => ({ unstable_cache: <T,>(read: T) => read }));

const answer = (body: BodyInit, type: string, status = 200) =>
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(body, { status, headers: { "Content-Type": type } }));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

test("asks the site a link leads to for its icon", async () => {
    const fetch = answer("icon", "image/x-icon; charset=UTF-8");
    expect(await fetchFavicon("https://kardify.com/2019/12/a.html?b=c")).toBe(`data:image/x-icon;base64,${btoa("icon")}`);
    expect(String(fetch.mock.calls[0][0])).toBe("https://kardify.com/favicon.ico");
});

test.each([
    ["an error", () => answer("", "image/x-icon", 404)],
    ["a page", () => answer("<html>", "text/html")],
    ["nothing", () => answer("", "image/x-icon")],
    ["a huge file", () => answer("x".repeat(33 * 1024), "image/png")],
    ["no connection", () => vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"))],
])("has no icon when the site answers with %s", async (_, mock) => {
    mock();
    expect(await fetchFavicon("https://example.test")).toBeNull();
});

test("has no icon for something that isn't a web address", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    expect(await fetchFavicon("mailto:a@example.test")).toBeNull();
    expect(await fetchFavicon("https://")).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
});
