import type React from "react";
import { cn } from "@/lib/utils";

export type StatusTone = "ok" | "warn" | "off";

const TONE_CLASS: Record<StatusTone, string> = {
  ok: "bg-[oklch(0.74_0.18_145)]",
  warn: "bg-[oklch(0.78_0.15_80)]",
  off: "bg-muted-foreground",
};

/** A status in words with a coloured dot. The dot only repeats what the words say. */
export function Status({
  tone,
  pulse = false,
  children,
}: {
  tone: StatusTone;
  pulse?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-inline">
      <span aria-hidden className="relative flex size-1.5 shrink-0">
        {pulse && (
          <span
            className={cn(
              "absolute inline-flex size-full animate-ping rounded-full opacity-40 motion-reduce:hidden",
              TONE_CLASS[tone]
            )}
          />
        )}
        <span className={cn("relative inline-flex size-full rounded-full", TONE_CLASS[tone])} />
      </span>
      <span>{children}</span>
    </span>
  );
}
