"use client";

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { useRestoredPage } from "@/components/common/RestoredPage";
import { densityToGamma, ditherToPaths } from "@/lib/dither";
import type { DitherMotion } from "@/lib/ditherMotions";
import { whenScrollRests } from "@/lib/scroll-rest";

/** Ink strength at a point of the icon, where x and y run from 0 (top left) to 1. */
export type DitherShade = (x: number, y: number) => number;

const solid: DitherShade = () => 1;

// Phosphor draws the duotone fill at 20%, which dithers away to almost nothing.
const DUOTONE_FILL_COVERAGE = 0.4;

// Few enough steps that dots land in visible batches, like a plotter, and not as a smooth fade.
const REVEAL_STEPS = 24;
const REVEAL_SECONDS = 0.9;
// Starts the reveal so far back that it is over. The dots still reprint on hover.
const ALREADY_REVEALED = -2 * REVEAL_SECONDS;
// Quicker than the first reveal, because it answers the pointer.
const REPRINT_SECONDS = 0.45;

// One delay for each animation of `.dither-dots` in globals.css: the reveal, then the reprint.
function dotDelays(step: number, revealDelay: number) {
  const progress = step / REVEAL_STEPS;
  return `${revealDelay + progress * REVEAL_SECONDS}s, ${progress * REPRINT_SECONDS}s`;
}

// Low, so the icon moves in steps like a small display.
const MOTION_FPS = 12;
// After the pointer leaves, the moved icon dissolves into the resting one.
const SETTLE_SECONDS = 0.2;
const SETTLE_STEPS = 4;

/**
 * Loops `draw` while `target` is hovered by a mouse, with `t` from 0 to 1. On leave `t` stops and
 * `settled` goes from 0 to 1, where 1 is the icon at rest. Returns the cleanup.
 */
function loopWhileHovered(
  target: Element,
  seconds: number,
  draw: (t: number, settled: number) => void
) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const frames = Math.round(seconds * MOTION_FPS);
  let request = 0;
  let hovered = false;
  let previousTime = 0;
  let elapsed = 0;
  let sinceLeave = 0;
  let drawn = "";
  let cancelEnter = () => {};

  const tick = (now: number) => {
    const delta = Math.max(0, now - previousTime) / 1000;
    previousTime = now;
    if (hovered) elapsed = (elapsed + delta) % seconds;
    else sinceLeave += delta;

    const t = Math.floor((elapsed / seconds) * frames) / frames;
    const settled = Math.min(1, Math.floor((sinceLeave / SETTLE_SECONDS) * SETTLE_STEPS) / SETTLE_STEPS);
    const next = `${t} ${settled}`;
    if (next !== drawn) {
      drawn = next;
      draw(t, settled);
    }
    request = settled < 1 ? requestAnimationFrame(tick) : 0;
  };

  const enter = () => {
    if (reducedMotion.matches) return;
    hovered = true;
    elapsed = 0;
    sinceLeave = 0;
    if (request) return;
    previousTime = performance.now();
    request = requestAnimationFrame(tick);
  };
  const onEnter = (event: Event) => {
    if ((event as PointerEvent).pointerType !== "mouse") return;
    cancelEnter();
    cancelEnter = whenScrollRests(enter);
  };
  const onLeave = () => {
    cancelEnter();
    hovered = false;
  };

  target.addEventListener("pointerenter", onEnter);
  target.addEventListener("pointerleave", onLeave);
  // The pointer may have been there before the page was ready.
  if (window.matchMedia("(hover: hover)").matches && target.matches(":hover")) enter();

  return () => {
    cancelEnter();
    cancelAnimationFrame(request);
    target.removeEventListener("pointerenter", onEnter);
    target.removeEventListener("pointerleave", onLeave);
  };
}

function rasterizeIcon(icon: SVGSVGElement, cells: number) {
  const canvas = document.createElement("canvas");
  canvas.width = cells;
  canvas.height = cells;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const { width, height } = icon.viewBox.baseVal;
  context.scale(cells / width, cells / height);
  for (const path of icon.querySelectorAll("path")) {
    context.globalAlpha = path.hasAttribute("opacity") ? DUOTONE_FILL_COVERAGE : 1;
    context.fill(new Path2D(path.getAttribute("d") ?? ""));
  }
  return context.getImageData(0, 0, cells, cells).data;
}

/**
 * A Phosphor icon drawn as a one-bit Bayer dither. It inks in `currentColor`, so colour it with
 * text utilities. Pass a `shade` defined outside render, because a new function redraws the icon.
 * With `revealDelay` the dots land one after another, and again when a parent `group` is hovered. On a
 * restored page they are there from the start.
 * With `motion` the icon also moves for as long as that `group` is hovered.
 */
export function DitheredIcon({
  icon: Icon,
  size = 256,
  cell = 2,
  density = 0.2,
  shade = solid,
  revealDelay,
  motion,
  className,
  style,
}: {
  icon: PhosphorIcon;
  /** Width and height in CSS pixels. */
  size?: number;
  /** Width of one dither cell in CSS pixels. */
  cell?: number;
  /** 0 (sparse) to 1 (heavy). */
  density?: number;
  shade?: DitherShade;
  /** Seconds until the first dots land. Leave it out to draw the icon at once. */
  revealDelay?: number;
  /** Define it outside render, like `shade`. */
  motion?: DitherMotion;
  className?: string;
  style?: CSSProperties;
}) {
  const sourceRef = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<string[]>([]);
  const restored = useRestoredPage();
  const reveals = revealDelay !== undefined;
  const cells = Math.max(1, Math.round(size / cell));

  useLayoutEffect(() => {
    const source = sourceRef.current;
    const pixels = source && rasterizeIcon(source, cells);
    if (!pixels) return;

    const alphaAt = (column: number, row: number) =>
      column >= 0 && column < cells && row >= 0 && row < cells
        ? pixels[(row * cells + column) * 4 + 3] / 255
        : 0;

    const gamma = densityToGamma(density);
    const draw = (t: number, settled: number) =>
      setPaths(
        ditherToPaths(
          (column, row) => {
            const x = column / cells;
            const y = row / cells;
            let alpha = alphaAt(column, row);
            if (motion && settled < 1) {
              const [movedX, movedY] = motion.warp(x, y, t);
              const moved = alphaAt(Math.round(movedX * cells), Math.round(movedY * cells));
              alpha = moved + (alpha - moved) * settled;
            }
            return Math.max(0, alpha * shade(x, y)) ** gamma;
          },
          cells,
          cells,
          reveals ? REVEAL_STEPS : 1
        )
      );
    draw(0, 1);

    const group = source.closest(".group");
    if (motion && group) return loopWhileHovered(group, motion.seconds, draw);
  }, [Icon, cells, density, shade, reveals, motion]);

  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
      style={style}
    >
      <defs>
        <Icon ref={sourceRef} weight="duotone" />
      </defs>
      {paths.map((path, step) => (
        <path
          key={step}
          d={path}
          className={reveals ? "dither-dots" : undefined}
          style={reveals ? { animationDelay: dotDelays(step, restored ? ALREADY_REVEALED : revealDelay) } : undefined}
        />
      ))}
    </svg>
  );
}
