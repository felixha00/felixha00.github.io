import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { StateIcon } from "@/components/common/StateIcon";

/** A whole page that only has a message: a missing page, or one that failed. */
export function StateScreen({
  icon,
  label,
  title,
  description,
  action,
}: {
  icon: PhosphorIcon;
  label: string;
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-section p-panel text-center font-mono">
      <StateIcon icon={icon} />
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <h1 className="font-display text-5xl text-balance">{title}</h1>
      <p className="text-sm text-balance text-muted-foreground">{description}</p>
      {action}
    </main>
  );
}
