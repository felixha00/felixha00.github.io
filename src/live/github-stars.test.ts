import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { githubRepo } from "@/lib/github-repo";
import { fillStars } from "./github-stars";

const REPO = "https://github.com/felixha00/lowcost-voltex";

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

test.each([
    [[null, "https://youtu.be/a", `${REPO}/blob/master/README.md`], "felixha00/lowcost-voltex"],
    [["https://github.com/a/b.git"], "a/b"],
    [["https://github.com/orgs/team/repositories"], null],
    [["https://github.com/felixha00"], null],
    [["https://github.com.evil.test/a/b"], null],
])("the repo in %j is %s", (urls, repo) => expect(githubRepo(urls)).toBe(repo));

test("fills in the current number", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ stargazers_count: 1234 }));
    expect(await fillStars("{stars} ⭐ on GitHub", [REPO])).toBe("1,234 ⭐ on GitHub");
});

test("leaves the outcome out while the number is unknown", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("", { status: 403 }));
    expect(await fillStars("{stars} ⭐ on GitHub", [REPO])).toBeNull();
    expect(await fillStars("{stars} ⭐ on GitHub", [])).toBeNull();
});

test("asks GitHub only when the outcome needs it", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    expect(await fillStars("4th Place", [REPO])).toBe("4th Place");
    expect(fetch).not.toHaveBeenCalled();
});
