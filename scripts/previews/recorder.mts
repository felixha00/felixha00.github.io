import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium, type Locator, type Page, type Request } from "playwright";

/** What the page is laid out at. It is rendered at twice this, so the scaled-down video stays sharp. */
const VIEWPORT = { width: 1440, height: 810 };
const PIXEL_RATIO = 2;
const VIDEO = { width: 1920, height: 1080, fps: 60 };

/** Where the drawn pointer starts. A route that ends here too loops without a jump. */
export const POINTER_START = { x: 900, y: 470 };

/**
 * How far the page's clock moves per frame. NOTE: not 1000 / 60, because Playwright's clock runs
 * requestAnimationFrame every 16 ms and any other step would skip or repeat one. At 60 frames per second
 * that plays 4% slower than real time.
 */
const FRAME_MS = 16;
/** Nobody sees the rehearsal, so it takes fewer, longer steps. */
const REHEARSAL_FRAME_MS = FRAME_MS * 8;
const LOADING_TIMEOUT_MS = 20_000;
/** How long a fetch that has answered may take to send the rest. */
const OPEN_FETCH_MS = 1_000;

export interface Route {
    /** Loads the page. */
    open: (page: Page) => Promise<unknown>;
    /** Hides what shouldn't be in the recording. */
    css?: string;
    /** The theme the page is asked for. Light when left out. */
    colorScheme?: "light" | "dark";
    /** Whether to draw a mouse pointer. */
    cursor: boolean;
    /** Runs once before the recording, such as closing a cookie banner. */
    prepare?: (page: Page) => Promise<void>;
    /** How much of the start loops on the project card. The whole video when left out. */
    cardSeconds?: number;
    /** What the video shows. It runs twice: the first time only fills the caches. */
    play: (take: Take) => Promise<void>;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Drives the page one frame at a time. Time only passes in `frame`, so loading never takes any. */
class Take {
    private pointer = POINTER_START;
    private pressed = false;

    readonly page: Page;
    readonly isRehearsal: boolean;
    private readonly isLoading: () => boolean;
    private readonly onFrame?: (image: Buffer) => Promise<void>;
    private readonly frameMs: number;

    /** Without `onFrame` it is a rehearsal. */
    constructor(page: Page, isLoading: () => boolean, onFrame?: (image: Buffer) => Promise<void>) {
        this.page = page;
        this.isLoading = isLoading;
        this.onFrame = onFrame;
        this.isRehearsal = !onFrame;
        this.frameMs = onFrame ? FRAME_MS : REHEARSAL_FRAME_MS;
    }

    private framesIn(ms: number) {
        return Math.max(1, Math.round(ms / this.frameMs));
    }

    /** Waits, in real time, until everything the page asked for has arrived and is drawn. */
    private async settle() {
        const deadline = Date.now() + LOADING_TIMEOUT_MS;
        do {
            while (this.isLoading()) {
                if (Date.now() > deadline) throw new Error(`Still loading after ${LOADING_TIMEOUT_MS / 1000} s: ${this.page.url()}`);
                await new Promise((resolve) => setTimeout(resolve, 5));
            }
            await this.page.evaluate(() => window.__preview.drawn());
            // Drawing can ask for more, such as an image that came into view.
        } while (this.isLoading());
    }

    private async frame() {
        await this.page.clock.runFor(this.frameMs);
        await this.page.evaluate((state) => window.__preview.step(state), {
            ms: this.frameMs,
            ...this.pointer,
            pressed: this.pressed,
        });
        if (this.onFrame) await this.onFrame(await this.picture());
        else await this.settle();
    }

    /** Takes the picture again when a page transition started meanwhile, because then it can be blank. */
    private async picture() {
        const started = () => this.page.evaluate(() => window.__preview.transitions());
        for (;;) {
            const before = await started();
            await this.settle();
            const image = await this.page.screenshot({ type: "jpeg", quality: 95, animations: "allow", caret: "initial" });
            if ((await started()) === before) return image;
        }
    }

    /** Lets the page run, such as to finish a transition or to give the viewer time to look. */
    async hold(ms: number) {
        for (let i = this.framesIn(ms); i > 0; i--) await this.frame();
    }

    /** Runs `step` once per frame, with a share of the way from 0 to 1 that starts and arrives slowly. */
    private async ease(ms: number, step: (share: number) => Promise<unknown>) {
        const count = this.framesIn(ms);
        for (let i = 1; i <= count; i++) {
            await step(easeInOut(i / count));
            await this.frame();
        }
    }

    /** Moves the pointer to the middle of an element, slowing down as it arrives. */
    async moveTo(target: Locator, ms = 650) {
        const box = await target.boundingBox();
        if (!box) throw new Error(`Not on the page: ${target}`);
        await this.moveToPoint({ x: box.x + box.width / 2, y: box.y + box.height / 2 }, ms);
    }

    async moveToPoint(to: { x: number; y: number }, ms = 650) {
        const from = this.pointer;
        await this.ease(ms, (share) => {
            this.pointer = { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
            return this.page.mouse.move(this.pointer.x, this.pointer.y);
        });
    }

    async click(target: Locator, ms?: number) {
        await this.moveTo(target, ms);
        await this.hold(100);
        this.pressed = true;
        await this.page.mouse.down();
        await this.hold(90);
        this.pressed = false;
        await this.page.mouse.up();
    }

    /** Scrolls the page to `top`, in pixels. */
    async scrollTo(top: number, ms: number) {
        const from = await this.page.evaluate(() => window.scrollY);
        await this.ease(ms, (share) =>
            this.page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), from + (top - from) * share)
        );
    }

    /** Types at an even pace into whatever has the focus. */
    async type(text: string, msPerKey = 90) {
        for (const key of text) {
            await this.page.keyboard.type(key);
            await this.hold(msPerKey);
        }
    }
}

declare global {
    interface Window {
        __preview: {
            step: (state: { ms: number; x: number; y: number; pressed: boolean }) => void;
            drawn: () => Promise<void>;
            /** How many page transitions have started. */
            transitions: () => number;
        };
    }
}

/**
 * Runs in the page before its own scripts. Playwright's clock covers timers, requestAnimationFrame and dates,
 * but not CSS transitions and Web Animations, so those are paused as they start and moved along by hand.
 */
function installStepper({ cursor }: { cursor: boolean }) {
    const nextFrame = window.requestAnimationFrame.bind(window);
    const held = new Set<Animation>();

    const hold = () => {
        for (const animation of document.getAnimations()) {
            if (held.has(animation) || animation.playState !== "running") continue;
            if (!(animation.timeline instanceof DocumentTimeline)) continue;
            animation.pause();
            animation.currentTime = 0;
            held.add(animation);
        }
    };
    const holdAlways = () => {
        hold();
        nextFrame(holdAlways);
    };
    nextFrame(holdAlways);

    const pointer = document.createElement("div");
    pointer.innerHTML =
        '<svg width="26" height="26" viewBox="0 0 26 26" style="display:block;overflow:visible"><path d="M3 2v19l5.2-4.9 3.3 7.6 3.6-1.6-3.3-7.4H19z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    pointer.style.cssText =
        "position:fixed;inset:0 auto auto 0;z-index:2147483647;pointer-events:none;transform-origin:3px 2px;filter:drop-shadow(0 2px 3px rgb(0 0 0/.3))";
    let scale = 1;

    // Until a page transition is ready the browser draws a blank page, so its start is watched.
    let transitions = 0;
    let transitionReady: Promise<unknown> = Promise.resolve();
    const startViewTransition = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
        const transition = startViewTransition(update);
        transitions++;
        transitionReady = transition.ready.catch(() => {});
        return transition;
    };

    window.__preview = {
        transitions: () => transitions,
        step({ ms, x, y, pressed }) {
            for (const animation of held) {
                const end = Number(animation.effect?.getComputedTiming().endTime ?? 0);
                if (animation.playState !== "paused") {
                    held.delete(animation);
                    continue;
                }
                const time = Number(animation.currentTime ?? 0) + ms;
                if (time >= end) {
                    held.delete(animation);
                    animation.finish();
                } else {
                    animation.currentTime = time;
                }
            }
            hold();
            if (!cursor) return;
            // On <html>, where the page's framework doesn't look. A popover, so it stays above open dialogs.
            if (!pointer.isConnected) document.documentElement.append(pointer);
            scale += ((pressed ? 0.82 : 1) - scale) * 0.35;
            pointer.style.transform = `translate(${x - 3}px, ${y - 2}px) scale(${scale})`;
        },
        async drawn() {
            const frame = () => new Promise((resolve) => nextFrame(resolve));
            await frame();
            await transitionReady;
            await Promise.all(
                [...document.images]
                    .filter((image) => {
                        const { top, bottom, width } = image.getBoundingClientRect();
                        return width > 0 && bottom > 0 && top < innerHeight;
                    })
                    // A broken image is the page's own problem and shows as such.
                    .map((image) => image.decode().catch(() => {}))
            );
            await frame();
        },
    };
}

/** Plays a route once to fill the caches, then again into a video file. Returns its length in seconds. */
export async function record(route: Route, output: string) {
    const browser = await chromium.launch({ channel: "chromium" });
    try {
        const context = await browser.newContext({
            viewport: VIEWPORT,
            deviceScaleFactor: PIXEL_RATIO,
            colorScheme: route.colorScheme ?? "light",
            reducedMotion: "no-preference",
        });
        await context.addInitScript(installStepper, { cursor: route.cursor });
        const page = await context.newPage();
        const pending = new Set<Request>();
        page.on("request", (request) => pending.add(request));
        page.on("requestfinished", (request) => pending.delete(request));
        page.on("requestfailed", (request) => pending.delete(request));
        // NOTE: some fetches answer and then stay open, such as the prefetches of Next.js and event streams.
        page.on("response", (response) => {
            if (response.request().resourceType() !== "fetch") return;
            setTimeout(() => pending.delete(response.request()), OPEN_FETCH_MS);
        });

        await page.clock.install();
        await route.open(page);
        if (route.css) await page.addStyleTag({ content: route.css });
        await page.clock.pauseAt(Date.now() + 5_000);
        await route.prepare?.(page);

        const isLoading = () => pending.size > 0;
        const rehearsal = new Take(page, isLoading);
        await rehearsal.hold(500);
        await route.play(rehearsal);

        const encoder = spawn(
            "ffmpeg",
            [
                "-hide_banner", "-loglevel", "error", "-y",
                "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(VIDEO.fps), "-i", "-",
                "-vf", `scale=${VIDEO.width}:${VIDEO.height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p`,
                "-c:v", "libx264", "-crf", "12", "-preset", "medium",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", output,
            ],
            { stdio: ["pipe", "inherit", "inherit"] }
        );
        const done = once(encoder, "close");
        let frames = 0;
        const take = new Take(page, isLoading, async (image) => {
            frames++;
            if (!encoder.stdin.write(image)) await once(encoder.stdin, "drain");
        });
        await route.play(take);
        encoder.stdin.end();
        const [code] = await done;
        if (code !== 0) throw new Error(`ffmpeg stopped with code ${code}`);
        return frames / VIDEO.fps;
    } finally {
        await browser.close();
    }
}
