import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Route } from "../recorder.mts";

/** Scrolls down a column of images, resting on each, and ends on the first again so it loops. */
export function reel(images: string[]): Route {
    return {
        cursor: false,
        async open(page) {
            const file = path.join(await mkdtemp(path.join(tmpdir(), "reel-")), "index.html");
            const column = [...images, images[0]]
                .map((image) => `<img src="${pathToFileURL(path.resolve(image))}">`)
                .join("");
            await writeFile(
                file,
                `<!doctype html><style>body{margin:0;background:#fff}img{display:block;width:100vw;min-height:100vh;object-fit:cover;margin-bottom:3vw}img:last-child{margin:0}</style>${column}`
            );
            await page.goto(pathToFileURL(file).href);
        },
        async play(take) {
            const stops = await take.page.evaluate(() =>
                [...document.images].map(({ offsetTop, offsetHeight }) => offsetTop + (offsetHeight - innerHeight) / 2)
            );
            await take.scrollTo(stops[0], 0);
            for (const stop of stops.slice(1)) {
                await take.hold(650);
                await take.scrollTo(stop, 1000);
            }
        },
    };
}
