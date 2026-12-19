import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { DitheredIcon, type DitherShade } from "@/components/common/DitheredIcon";
import { cn } from "@/lib/utils";

// Where the card's corner crops the icon, as a fraction of the icon's size.
const CORNER = { x: 0.84, y: 0.16 };

// Fades out in every direction from the card's corner, and starts below full ink so no part turns
// solid: the icon dissolves into the card instead of ending at a hard outline.
const shadeFromCorner: DitherShade = (x, y) =>
  0.88 * Math.max(0, 1 - Math.hypot(x - CORNER.x, y - CORNER.y) / 0.95);

export function CardWatermark({
  icon,
  className,
}: {
  icon: PhosphorIcon;
  className?: string;
}) {
  return (
    <DitheredIcon
      icon={icon}
      shade={shadeFromCorner}
      className={cn(
        "pointer-events-none absolute -z-10 -top-bleed -right-bleed text-foreground/10",
        className
      )}
    />
  );
}
