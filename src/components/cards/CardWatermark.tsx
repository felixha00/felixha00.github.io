import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { DitheredIcon, type DitherShade } from "@/components/common/DitheredIcon";
import type { DitherMotion } from "@/lib/ditherMotions";
import { cn } from "@/lib/utils";

// How much of the icon the card's top and right edges cut off, as a fraction of its size.
// In 32nds, so sizes that are multiples of 32 land on whole pixels and the dots stay even.
const CROP = 5 / 32;
const CORNER = { x: 1 - CROP, y: CROP };

// Fades out in every direction from the card's corner, and starts below full ink so no part turns
// solid: the icon dissolves into the card instead of ending at a hard outline.
const shadeFromCorner: DitherShade = (x, y) =>
  0.88 * Math.max(0, 1 - Math.hypot(x - CORNER.x, y - CORNER.y) / 0.95);

export function CardWatermark({
  icon,
  size = 256,
  density,
  revealDelay,
  motion,
  className,
}: {
  icon: PhosphorIcon;
  size?: number;
  density?: number;
  revealDelay?: number;
  motion?: DitherMotion;
  className?: string;
}) {
  return (
    <DitheredIcon
      icon={icon}
      size={size}
      density={density}
      shade={shadeFromCorner}
      revealDelay={revealDelay}
      motion={motion}
      className={cn(
        "pointer-events-none absolute -z-10 text-foreground/10",
        className
      )}
      style={{ top: -size * CROP, right: -size * CROP }}
    />
  );
}
