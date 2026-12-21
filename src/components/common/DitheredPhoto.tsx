"use client";

import { useLayoutEffect, useRef } from "react";
import { useRestoredPage } from "@/components/common/RestoredPage";
import { ditherStep } from "@/lib/dither";
import { createDotField } from "@/lib/dotField";
import { useScatteredDots, type DotPainting } from "@/hooks/use-scattered-dots";
import { cn } from "@/lib/utils";

// Photos fade in whole. Printing dot by dot, like `DitheredIcon`, is too busy over an area this large.
const FADE_IN = { duration: 400, easing: "ease-out" };

// The average photo inks this share of its cells, so dark and bright photos get the same weight.
const MEAN_COVERAGE = 0.36;
// Below full ink, so no area turns solid.
const MAX_COVERAGE = 0.9;
// Ignores the darkest and lightest few pixels when stretching a photo to the full tonal range.
const CLIPPED_SHARE = 0.02;

// Photos that have loaded, by `src`, so a restored page can draw them before it is first shown.
const loadedPhotos = new Map<string, HTMLImageElement>();

/** Ink strength at a point of the photo, where x and y run from 0 (top left) to 1. */
export type PhotoShade = (x: number, y: number) => number;

/** Where the photo's subject is, as fractions of its size. */
interface Focus {
    x: number;
    y: number;
}

/** An element the dots keep off, and the share of ink that stays behind it. */
interface Cleared {
    box: DOMRect;
    rest: number;
}

// Space around a cleared element, in CSS pixels: fully cleared up to the first, back at full ink at the second.
const CLEAR_MARGIN = 8;
const CLEAR_FADE_END = 40;

/** Where an element ends up, even if it is still sliding in. */
function restingBox(element: HTMLElement) {
    const { x, y, width, height } = element.getBoundingClientRect();
    const { m41, m42 } = new DOMMatrix(getComputedStyle(element).transform);
    return new DOMRect(x - m41, y - m42, width, height);
}

/** How much ink is left at a point, so that it keeps off the given elements. Follows their shape with rounded corners. */
function keepOff(cleared: Cleared[], x: number, y: number) {
    return cleared.reduce((ink, { box, rest }) => {
        const distance = Math.hypot(
            Math.max(box.left - x, 0, x - box.right),
            Math.max(box.top - y, 0, y - box.bottom)
        );
        const share = (distance - CLEAR_MARGIN) / (CLEAR_FADE_END - CLEAR_MARGIN);
        return Math.min(ink, rest + (1 - rest) * Math.min(Math.max(share, 0), 1));
    }, 1);
}

/** The photo's brightness and opacity per cell, cropped like `object-fit: cover` around `focus`. */
function sampleCover(photo: HTMLImageElement, columns: number, rows: number, focus: Focus) {
    const canvas = document.createElement("canvas");
    canvas.width = columns;
    canvas.height = rows;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;

    const scale = Math.max(columns / photo.naturalWidth, rows / photo.naturalHeight);
    const width = columns / scale;
    const height = rows / scale;
    const start = (size: number, visible: number, center: number) =>
        Math.min(Math.max(size * center - visible / 2, 0), size - visible);
    context.imageSmoothingQuality = "high";
    context.drawImage(
        photo,
        start(photo.naturalWidth, width, focus.x),
        start(photo.naturalHeight, height, focus.y),
        width,
        height,
        0,
        0,
        columns,
        rows
    );

    const { data } = context.getImageData(0, 0, columns, rows);
    const cells = { length: columns * rows };
    return {
        tones: Float32Array.from(
            cells,
            (_, i) => (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255
        ),
        opacity: Float32Array.from(cells, (_, i) => data[i * 4 + 3] / 255),
    };
}

/**
 * Stretches the tones to the full range and sets their average to `MEAN_COVERAGE`. In place.
 * Only the opaque part of the photo sets the levels. The more transparent a cell, the less ink it takes.
 */
function toCoverage(tones: Float32Array, opacity: Float32Array, lightInk: boolean) {
    const sorted = tones.filter((_, i) => opacity[i] > 0.5).sort();
    if (!sorted.length) {
        tones.fill(0);
        return;
    }
    const low = sorted[Math.floor(sorted.length * CLIPPED_SHARE)];
    const high = sorted[Math.ceil(sorted.length * (1 - CLIPPED_SHARE)) - 1];
    const range = high - low || 1;
    const inkOf = (tone: number) => {
        const light = Math.min(Math.max((tone - low) / range, 0), 1);
        return lightInk ? light : 1 - light;
    };

    const average = sorted.reduce((sum, tone) => sum + inkOf(tone), 0) / sorted.length;
    const gamma = Math.log(MEAN_COVERAGE) / Math.log(Math.min(Math.max(average, 0.05), 0.95));
    for (let i = 0; i < tones.length; i++) tones[i] = MAX_COVERAGE * inkOf(tones[i]) ** gamma * opacity[i];
}

/**
 * A photo drawn as a one-bit Bayer dither in `currentColor`. It fills the box its classes give it
 * and draws nothing if the photo can't load. It fades in once, except on a restored page.
 * The dots keep off siblings marked `data-dither-clear`. Give that a value from 0 to 1 to keep that share of
 * the ink behind them. Pass a `shade` defined outside render, because a new function redraws it.
 * With `scatters`, a mouse moving over the photo's parent scatters the dots, and they spring back.
 */
export function DitheredPhoto({
    src,
    lightInk,
    shade,
    focus: { x: focusX, y: focusY } = { x: 0.5, y: 0.5 },
    cell = 2,
    scatters = false,
    className,
}: {
    /** Must be on this origin, or the browser won't let the pixels be read. */
    src: string;
    /** Whether the ink is lighter than what it is drawn on. Light ink draws the photo's highlights. */
    lightInk: boolean;
    shade: PhotoShade;
    focus?: Focus;
    /** Width of one dither cell in CSS pixels. */
    cell?: number;
    /** Whether the mouse scatters the dots. Not with reduced motion. */
    scatters?: boolean;
    className?: string;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const restored = useRestoredPage();
    // The photo as it is on the canvas, kept only for a photo that scatters.
    const paintingRef = useRef<DotPainting | null>(null);
    useScatteredDots(canvasRef, paintingRef, cell, scatters);

    // A layout effect, so that a restored page never shows without its photos.
    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) return;

        const loaded = loadedPhotos.get(src);
        const photo = loaded ?? new Image();

        /** Draws the photo for the current size. */
        const draw = () => {
            const columns = Math.ceil(canvas.clientWidth / cell);
            const rows = Math.ceil(canvas.clientHeight / cell);
            if (!columns || !rows) return;
            const cells = sampleCover(photo, columns, rows, { x: focusX, y: focusY });
            if (!cells) return;

            const { tones, opacity } = cells;
            toCoverage(tones, opacity, lightInk);
            canvas.width = columns;
            canvas.height = rows;
            // The ink as a pixel, read back from the canvas, which understands every colour CSS can give.
            context.fillStyle = getComputedStyle(canvas).color;
            context.fillRect(0, 0, 1, 1);
            const [ink] = new Uint32Array(context.getImageData(0, 0, 1, 1).data.buffer);
            const { left, top } = canvas.getBoundingClientRect();
            const cleared = Array.from(
                canvas.parentElement?.querySelectorAll<HTMLElement>("[data-dither-clear]") ?? [],
                (element) => ({
                    box: restingBox(element),
                    rest: Number(element.dataset.ditherClear) || 0,
                })
            );
            const image = context.createImageData(columns, rows);
            const pixels = new Uint32Array(image.data.buffer);
            const dots: number[] = [];
            tones.forEach((tone, i) => {
                const x = i % columns;
                const y = Math.floor(i / columns);
                const prints = (coverage: number) => ditherStep(coverage, x, y, 1) === 0;
                const coverage = tone * shade(x / columns, y / rows);
                // Keeping off only takes ink away, so the slow part is left to the few cells that have enough.
                if (prints(coverage) && prints(coverage * keepOff(cleared, left + x * cell, top + y * cell))) {
                    pixels[i] = ink;
                    dots.push(i);
                }
            });
            context.putImageData(image, 0, 0);
            paintingRef.current = scatters
                ? { field: createDotField(columns, rows, Uint32Array.from(dots), pixels, ink, cell), image }
                : null;
        };

        const resize = new ResizeObserver(() => {
            const unchanged =
                canvas.width === Math.ceil(canvas.clientWidth / cell) &&
                canvas.height === Math.ceil(canvas.clientHeight / cell);
            if (!unchanged) draw();
        });

        const show = () => {
            draw();
            if (!restored && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                // Up to the opacity its classes give it.
                canvas.animate({ opacity: ["0", getComputedStyle(canvas).opacity] }, FADE_IN);
            }
            resize.observe(canvas);
        };

        photo.onload = () => {
            loadedPhotos.set(src, photo);
            show();
        };

        // Loads once it comes near the screen, so a long list of photos doesn't load and draw at once.
        const approach = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                approach.disconnect();
                if (loaded) {
                    show();
                    return;
                }
                photo.src = src;
            },
            { rootMargin: "100px" }
        );
        if (loaded && restored) show();
        else approach.observe(canvas);

        return () => {
            approach.disconnect();
            photo.onload = null;
            resize.disconnect();
            paintingRef.current = null;
        };
    }, [src, lightInk, shade, focusX, focusY, cell, scatters, restored]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden
            className={cn("pointer-events-none [image-rendering:pixelated]", className)}
        />
    );
}
