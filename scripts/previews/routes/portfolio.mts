import { POINTER_START, type Route } from "../recorder.mts";

/**
 * This site: the role keys and category cards of the home page, the project list, a project, and back to the start.
 *
 * NOTE: the recorder can't step a `<video>`, so the pointer never rests on a project card with a clip, and the
 * project it opens has no videos. In the list, the middle column has no clips.
 */
export const portfolio: Route = {
    open: (page) => page.goto("https://felixha.com"),
    colorScheme: "dark",
    cursor: true,
    // The first part, which ends where it started and loops by itself.
    cardSeconds: 7.5,
    async play(take) {
        const { page } = take;
        const hero = page.locator("#hero-div");
        const category = (slug: string) => hero.locator(`a[href="/projects?cat=${slug}"]`);

        await take.hold(300);
        for (const role of ["Designer", "Engineer", "Maker"]) {
            await take.click(hero.getByText(role, { exact: true }), 480);
        }
        await take.hold(250);
        for (const slug of ["hdw", "sfw", "viz", "biz"]) {
            await take.moveTo(category(slug), 450);
            await take.hold(120);
        }
        await take.moveToPoint(POINTER_START, 700);
        // The card clip is cut in here, once the confetti has fallen out.
        await take.hold(1700);

        await take.click(hero.locator('a[href="/projects"]'), 800);
        await take.hold(900);
        await take.moveToPoint({ x: 740, y: 650 }, 600);
        await take.scrollTo(900, 1400);
        await take.hold(500);
        await take.scrollTo(0, 1100);
        await take.hold(200);
        // Up the middle column first, around the clip in the left one.
        await take.moveToPoint({ x: 650, y: 78 }, 600);
        await take.click(page.getByRole("radio", { name: "Hardware & Tangibles" }), 400);
        await take.hold(700);

        await take.click(page.getByRole("link", { name: "View CycleVision" }).first());
        await take.hold(2200);

        await take.click(page.getByRole("navigation").locator('a[href="/"]').first(), 800);
        await take.hold(500);
        await take.moveToPoint(POINTER_START, 800);
        // NOTE: the recording starts where the rehearsal ends. This lands between two ticks of the clock card, so the
        // first frame, which is also the main image, doesn't show a digit rolling over.
        await take.hold(2400);
    },
};
