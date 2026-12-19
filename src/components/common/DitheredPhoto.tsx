"use client";

import { useEffect, useRef } from "react";
import { ditherStep } from "@/lib/dither";
import { cn } from "@/lib/utils";

// The same reveal as `DitheredIcon`: dots land in visible batches.
const REVEAL_STEPS = 24;
const REVEAL_SECONDS = 0.9;

// The average photo inks this share of its cells, so dark and bright photos get the same weight.
const MEAN_COVERAGE = 0.36;
// Below full ink, so no area turns solid.
const MAX_COVERAGE = 0.9;
// Ignores the darkest and lightest few pixels when stretching a photo to the full tonal range.
const CLIPPED_SHARE = 0.02;

/** Ink strength at a point of the photo, where x and y run from 0 (top left) to 1. */
export type PhotoShade = (x: number, y: number) => number;

/** Where the photo's subject is, as fractions of its size. */
interface Focus {
    x: number;
    y: number;
}

// Space around a cleared element, in CSS pixels: fully blank up to the first, back at full ink at the second.
const CLEAR_MARGIN = 8;
const CLEAR_FADE_END = 40;

/** How much ink is left at a point, so that it keeps off the given boxes. Follows their shape with rounded corners. */
function keepOff(boxes: DOMRect[], x: number, y: number) {
    return boxes.reduce((ink, box) => {
        const distance = Math.hypot(
            Math.max(box.left - x, 0, x - box.right),
            Math.max(box.top - y, 0, y - box.bottom)
        );
        const share = (distance - CLEAR_MARGIN) / (CLEAR_FADE_END - CLEAR_MARGIN);
        return Math.min(ink, Math.max(share, 0));
    }, 1);
}

/** The photo's brightness per cell, cropped like `object-fit: cover` around `focus`. */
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
    return Float32Array.from(
        { length: columns * rows },
        (_, i) => (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255
    );
}

/** Stretches the tones to the full range and sets their average to `MEAN_COVERAGE`. In place. */
function toCoverage(tones: Float32Array, lightInk: boolean) {
    const sorted = tones.slice().sort();
    const low = sorted[Math.floor(sorted.length * CLIPPED_SHARE)];
    const high = sorted[Math.ceil(sorted.length * (1 - CLIPPED_SHARE)) - 1];
    const range = high - low || 1;

    let sum = 0;
    for (let i = 0; i < tones.length; i++) {
        const light = Math.min(Math.max((tones[i] - low) / range, 0), 1);
        tones[i] = lightInk ? light : 1 - light;
        sum += tones[i];
    }
    const mean = Math.min(Math.max(sum / tones.length, 0.05), 0.95);
    const gamma = Math.log(MEAN_COVERAGE) / Math.log(mean);
    for (let i = 0; i < tones.length; i++) tones[i] = MAX_COVERAGE * tones[i] ** gamma;
}

/**
 * A photo drawn as a one-bit Bayer dither in `currentColor`. It fills the box its classes give it
 * and draws nothing if the photo can't load. The dots land one batch after another and
 * keep off siblings marked `data-dither-clear`. Pass a `shade` defined outside render, because a new function redraws it.
 */
export function DitheredPhoto({
    src,
    lightInk,
    shade,
    focus: { x: focusX, y: focusY } = { x: 0.5, y: 0.5 },
    cell = 2,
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
    className?: string;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) return;

        const photo = new Image();
        let steps: Int8Array = new Int8Array();
        let request = 0;

        const draw = (from: number, to: number) => {
            context.fillStyle = getComputedStyle(canvas).color;
            for (let i = 0; i < steps.length; i++) {
                if (steps[i] < from || steps[i] >= to) continue;
                context.fillRect(i % canvas.width, Math.floor(i / canvas.width), 1, 1);
            }
        };

        const print = () => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                draw(0, REVEAL_STEPS);
                return;
            }
            const start = performance.now();
            let drawn = 0;
            const tick = (now: number) => {
                const progress = Math.max(0, now - start) / 1000 / REVEAL_SECONDS;
                const next = Math.min(REVEAL_STEPS, Math.ceil(progress * REVEAL_STEPS));
                if (next > drawn) draw(drawn, next);
                drawn = Math.max(drawn, next);
                if (drawn < REVEAL_STEPS) request = requestAnimationFrame(tick);
            };
            request = requestAnimationFrame(tick);
        };

        /** Dithers the photo for the current size. False when there is nothing to draw. */
        const prepare = () => {
            const columns = Math.ceil(canvas.clientWidth / cell);
            const rows = Math.ceil(canvas.clientHeight / cell);
            if (!columns || !rows) return false;
            const tones = sampleCover(photo, columns, rows, { x: focusX, y: focusY });
            if (!tones) return false;

            toCoverage(tones, lightInk);
            canvas.width = columns;
            canvas.height = rows;
            const { left, top } = canvas.getBoundingClientRect();
            const cleared = Array.from(
                canvas.parentElement?.querySelectorAll("[data-dither-clear]") ?? [],
                (element) => element.getBoundingClientRect()
            );
            steps = Int8Array.from(tones, (tone, i) => {
                const x = i % columns;
                const y = Math.floor(i / columns);
                const ink = shade(x / columns, y / rows) * keepOff(cleared, left + x * cell, top + y * cell);
                return ditherStep(tone * ink, x, y, REVEAL_STEPS);
            });
            return true;
        };

        const resize = new ResizeObserver(() => {
            const unchanged =
                canvas.width === Math.ceil(canvas.clientWidth / cell) &&
                canvas.height === Math.ceil(canvas.clientHeight / cell);
            if (unchanged) return;
            cancelAnimationFrame(request);
            if (prepare()) draw(0, REVEAL_STEPS);
        });

        photo.onload = () => {
            if (prepare()) print();
            resize.observe(canvas);
        };
        photo.src = src;

        return () => {
            photo.onload = null;
            resize.disconnect();
            cancelAnimationFrame(request);
        };
    }, [src, lightInk, shade, focusX, focusY, cell]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden
            className={cn("pointer-events-none [image-rendering:pixelated]", className)}
        />
    );
}
