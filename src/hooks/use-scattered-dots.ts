import { useEffect, type RefObject } from "react";
import type { DotField } from "@/lib/dotField";
import { useReducedMotion } from "./use-reduced-motion";

/** A dithered picture on a canvas: its dots, and the pixels they are drawn into. */
export interface DotPainting {
    field: DotField;
    image: ImageData;
}

/**
 * Lets a mouse moving over the canvas's parent scatter the picture's dots, which then spring back.
 * The canvas itself can let the mouse through to what is on top of it. Does nothing with reduced motion.
 *
 * `paintingRef` holds the picture now on the canvas, or null while there is none. `cell` is the width
 * of one of its cells in CSS pixels.
 */
export function useScatteredDots(
    canvasRef: RefObject<HTMLCanvasElement | null>,
    paintingRef: RefObject<DotPainting | null>,
    cell: number,
    enabled: boolean
) {
    const scatters = !useReducedMotion() && enabled;

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        const surface = canvas?.parentElement;
        if (!scatters || !canvas || !context || !surface) return;

        // Runs only while dots are away from home.
        let frame = 0;
        let lastFrame = 0;
        const animate = (now: number) => {
            frame = 0;
            const painting = paintingRef.current;
            if (!painting) return;
            // The field shortens a step that is too long, as the first one is.
            const dirty = painting.field.step((now - lastFrame) / 1000);
            lastFrame = now;
            if (dirty) context.putImageData(painting.image, 0, 0, dirty.x, dirty.y, dirty.width, dirty.height);
            if (painting.field.moving) frame = requestAnimationFrame(animate);
        };

        // Where the mouse last was, in cells. Null once it has left, so that coming back in somewhere
        // else doesn't count as a movement.
        let mouse: { x: number; y: number } | null = null;
        const push = (event: PointerEvent) => {
            const field = paintingRef.current?.field;
            if (event.pointerType !== "mouse" || !field) return;
            const { left, top } = canvas.getBoundingClientRect();
            const x = (event.clientX - left) / cell;
            const y = (event.clientY - top) / cell;
            if (mouse) field.push(x, y, x - mouse.x, y - mouse.y);
            mouse = { x, y };
            if (field.moving && !frame) frame = requestAnimationFrame(animate);
        };
        const forgetMouse = () => {
            mouse = null;
        };
        /** Puts the dots home at once. For the picture on the canvas at that moment, not the one of this render. */
        const settle = () => {
            const painting = paintingRef.current;
            if (!painting?.field.moving) return;
            while (painting.field.moving) painting.field.step(1);
            context.putImageData(painting.image, 0, 0);
        };

        surface.addEventListener("pointermove", push, { passive: true });
        surface.addEventListener("pointerleave", forgetMouse);

        return () => {
            surface.removeEventListener("pointermove", push);
            surface.removeEventListener("pointerleave", forgetMouse);
            cancelAnimationFrame(frame);
            // So that turning reduced motion on never leaves them scattered.
            settle();
        };
    }, [canvasRef, paintingRef, cell, scatters]);
}
