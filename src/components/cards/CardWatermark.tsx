import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export function CardWatermark({
  icon: Icon,
  className,
}: {
  icon: PhosphorIcon;
  className?: string;
}) {
  return (
    <Icon
      aria-hidden
      weight="duotone"
      className={cn(
        "pointer-events-none absolute -z-10 -top-bleed -right-bleed size-64",
        // NOTE: both layers are opaque mixes of the card colour, because
        // translucent layers stack where they overlap and muddy the tones.
        // [opacity] matches Phosphor's duotone fill path, drawn at 20%.
        "text-[color-mix(in_oklab,var(--foreground)_6%,var(--card))]",
        "[&_[opacity]]:fill-[color-mix(in_oklab,var(--foreground)_3%,var(--card))] [&_[opacity]]:opacity-100",
        className
      )}
    />
  );
}
