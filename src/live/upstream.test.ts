import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchUpstream, liveRoute } from "./upstream";

// Outside a request `connection()` throws; whether the route stays out of the build is Next's part.
vi.mock("next/server", async (original) => ({
    ...(await original<typeof import("next/server")>()),
    connection: async () => {},
}));

const get = liveRoute(() => fetchUpstream("homelab", "https://upstream.test"), { cacheSeconds: 60 });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

test("passes the answer on with a cache lifetime", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ ok: 1 }));
    const response = await get();
    expect(await response.json()).toEqual({ ok: 1 });
    expect(response.headers.get("cache-control")).toContain("s-maxage=60");
});

test.each([
    ["unreachable", () => Promise.reject(new TypeError("fetch failed"))],
    ["failing", () => Promise.resolve(new Response("", { status: 503 }))],
    ["not JSON", () => Promise.resolve(new Response("<html>"))],
])("answers an uncached 502 when the upstream is %s", async (_, answer) => {
    vi.spyOn(globalThis, "fetch").mockImplementation(answer);
    const response = await get();
    expect(response.status).toBe(502);
    expect(response.headers.get("cache-control")).toBe("no-store");
});

test("does not hide a bug of its own as an outage", async () => {
    const broken = liveRoute(async () => { throw new RangeError("bug"); }, { cacheSeconds: 60 });
    await expect(broken()).rejects.toThrow(RangeError);
});
