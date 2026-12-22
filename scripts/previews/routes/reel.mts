import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Route } from "../recorder.mts";

/** How long each image stays after the cut to it. */
const DWELL_MS = 1600;

/** Shows the images one after another, each filling the frame, with a cut between them and from the last to the first. */
export function reel(images: string[]): Route {
    return {
        cursor: false,
        async open(page) {
            const file = path.join(await mkdtemp(path.join(tmpdir(), "reel-")), "index.html");
            const column = images.map((image) => `<img src="${pathToFileURL(path.resolve(image))}">`).join("");
            await writeFile(
                file,
                `<!doctype html><style>body{margin:0;background:#fff}img{display:block;width:100vw;height:100vh;object-fit:cover}</style>${column}`
            );
            await page.goto(pathToFileURL(file).href);
        },
        async play(take) {
            const tops = await take.page.evaluate(() => [...document.images].map((image) => image.offsetTop));
            for (const top of tops) {
                // No time to scroll in is a jump.
                await take.scrollTo(top, 0);
                await take.hold(DWELL_MS);
            }
        },
    };
}
