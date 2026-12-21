import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchFavicon } from "./favicon";

// Outside Next there is no cache to keep answers in. Next only replaces the kept one when the read doesn't throw.
const kept = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({
    unstable_cache: (read: (origin: string) => Promise<string | null>) => async (origin: string) => {
        const result = await read(origin);
        kept(result);
        return result;
    },
}));

const answer = (body: BodyInit, type: string, status = 200) =>
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(body, { status, headers: { "Content-Type": type } }));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => {
    vi.restoreAllMocks();
    kept.mockClear();
});

test("asks the site a link leads to for its icon", async () => {
    const fetch = answer("icon", "image/x-icon; charset=UTF-8");
    expect(await fetchFavicon("https://kardify.com/2019/12/a.html?b=c")).toBe(`data:image/x-icon;base64,${btoa("icon")}`);
    expect(String(fetch.mock.calls[0][0])).toBe("https://kardify.com/favicon.ico");
});

test.each([
    ["not found", () => answer("", "image/x-icon", 404)],
    ["a page", () => answer("<html>", "text/html")],
    ["nothing", () => answer("", "image/x-icon")],
    ["a huge file", () => answer("x".repeat(33 * 1024), "image/png")],
])("has no icon when the site answers with %s", async (_, mock) => {
    mock();
    expect(await fetchFavicon("https://example.test")).toBeNull();
    expect(kept).toHaveBeenCalledWith(null);
});

test.each([
    ["is unreachable", () => vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"))],
    ["is down", () => answer("", "text/html", 503)],
    ["turns the server away", () => answer("", "text/html", 403)],
])("doesn't replace a known icon when the site %s", async (_, mock) => {
    mock();
    expect(await fetchFavicon("https://example.test")).toBeNull();
    expect(kept).not.toHaveBeenCalled();
});

test("has no icon for something that isn't a web address", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    expect(await fetchFavicon("mailto:a@example.test")).toBeNull();
    expect(await fetchFavicon("https://")).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
});
