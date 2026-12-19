import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { DitheredIcon, type DitherShade } from "@/components/common/DitheredIcon";
import type { DitherMotion } from "@/lib/ditherMotions";

// Dissolves towards the text below it, and starts below full ink so no part turns solid.
const shadeDownwards: DitherShade = (_x, y) => 0.9 * Math.min(1, 1.5 * (1 - y));

/**
 * The dithered icon above the message of a screen with nothing else on it: an empty list, a missing
 * page, an error. With `motion` it moves while a parent `group` is hovered.
 */
export function StateIcon({ icon, motion }: { icon: PhosphorIcon; motion?: DitherMotion }) {
  return (
    <DitheredIcon
      icon={icon}
      size={192}
      density={0.5}
      shade={shadeDownwards}
      revealDelay={0.1}
      motion={motion}
      className="pointer-events-none text-foreground/40"
    />
  );
}
