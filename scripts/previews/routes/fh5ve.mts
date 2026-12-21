import { POINTER_START, type Route } from "../recorder.mts";

/** The FH5VE store: a deck, the collections and the search, and back to the start. */
export const fh5ve: Route = {
    open: (page) => page.goto("https://fh5ve.com/ca"),
    // The stock notice is about today, and the video outlives it.
    css: `
        section[aria-label="Announcements"] { display: none }
        /* The hero leaves room for the notice. */
        .min-h-hero { min-height: 100svh !important }
    `,
    cursor: true,
    card: { start: 0, duration: 8 },
    prepare: (page) => page.getByRole("button", { name: "Decline" }).click(),
    async play(take) {
        const { page } = take;
        const nav = page.getByRole("banner");

        await take.hold(500);
        await take.click(page.getByRole("link", { name: "See the deck" }));
        await take.hold(1100);
        await take.scrollTo(830, 1200);
        await take.hold(450);
        await take.scrollTo(2380, 1500);
        await take.hold(500);

        await take.click(nav.getByRole("link", { name: "Collections" }));
        await take.hold(1000);
        await take.click(page.getByRole("main").getByRole("link", { name: "Bundles" }));
        await take.hold(900);
        await take.scrollTo(520, 1000);
        await take.hold(400);

        await take.click(nav.getByText("Search decks"));
        await take.hold(500);
        await take.type("izo");
        await take.hold(1000);
        // The store remembers what was typed, and would open with it in the recording.
        if (take.isRehearsal) await page.getByPlaceholder("Search decks").fill("");
        await take.click(page.getByRole("button", { name: "Close search" }));
        await take.hold(350);

        await take.click(nav.locator('a[href="/ca"]').first());
        await take.hold(500);
        await take.moveToPoint(POINTER_START, 800);
        await take.hold(700);
    },
};
