/** Records the videos of a project, see "Previews" in README.md. */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { record, type Route } from "./recorder.mts";
import { fh5ve } from "./routes/fh5ve.mts";
import { reel } from "./routes/reel.mts";

const SITES: Record<string, Route> = { fh5ve };
const OUTPUT = "previews";

const [name, ...images] = process.argv.slice(2);
const route = images.length > 0 ? reel(images) : SITES[name];
if (!route || !/^[\w-]+$/.test(name)) {
    console.error(`Usage: pnpm preview <${Object.keys(SITES).join(" | ")}>\n       pnpm preview <name> <image> <image> …`);
    process.exit(1);
}

mkdirSync(OUTPUT, { recursive: true });
const file = (suffix: string) => path.join(OUTPUT, `${name}${suffix}`);
const master = file("-master.mp4");
const ffmpeg = (...args: string[]) =>
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });

console.log(`Recording ${name}. This takes a few minutes.`);
const seconds = await record(route, master);

ffmpeg("-i", master, "-c:v", "libx264", "-crf", "24", "-preset", "slow", "-movflags", "+faststart", file(".mp4"));
ffmpeg("-i", master, "-frames:v", "1", "-q:v", "2", file(".jpg"));
const { start, duration } = route.card ?? { start: 0, duration: seconds };
// make-clip.sh never overwrites a file.
rmSync(file("-card.mp4"), { force: true });
execFileSync("sh", ["scripts/make-clip.sh", master, String(start), file("-card.mp4"), String(duration)], { stdio: "inherit" });

console.log(`${file(".mp4")}: ${seconds.toFixed(1)} s, ${Math.round(statSync(file(".mp4")).size / 1024)} KB`);
