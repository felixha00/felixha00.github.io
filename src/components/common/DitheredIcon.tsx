"use client";

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { useLayoutEffect, useRef, useState } from "react";
import { densityToGamma, ditherToPath } from "@/lib/dither";

/** Ink strength at a point of the icon, where x and y run from 0 (top left) to 1. */
export type DitherShade = (x: number, y: number) => number;

const solid: DitherShade = () => 1;

// Phosphor draws the duotone fill at 20%, which dithers away to almost nothing.
const DUOTONE_FILL_COVERAGE = 0.4;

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
 */
export function DitheredIcon({
  icon: Icon,
  size = 256,
  cell = 2,
  density = 0.2,
  shade = solid,
  className,
}: {
  icon: PhosphorIcon;
  /** Width and height in CSS pixels. */
  size?: number;
  /** Width of one dither cell in CSS pixels. */
  cell?: number;
  /** 0 (sparse) to 1 (heavy). */
  density?: number;
  shade?: DitherShade;
  className?: string;
}) {
  const sourceRef = useRef<SVGSVGElement>(null);
  const [path, setPath] = useState("");
  const cells = Math.max(1, Math.round(size / cell));

  useLayoutEffect(() => {
    const pixels = sourceRef.current && rasterizeIcon(sourceRef.current, cells);
    if (!pixels) return;

    const gamma = densityToGamma(density);
    setPath(
      ditherToPath(
        (x, y) => {
          const alpha = pixels[(y * cells + x) * 4 + 3] / 255;
          return Math.max(0, alpha * shade(x / cells, y / cells)) ** gamma;
        },
        cells,
        cells
      )
    );
  }, [Icon, cells, density, shade]);

  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
    >
      <defs>
        <Icon ref={sourceRef} weight="duotone" />
      </defs>
      <path d={path} />
    </svg>
  );
}
