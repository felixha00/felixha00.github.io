import type { ComponentProps, ReactNode } from "react";
import { DitherHover } from "@/components/common/DitherHover";
import { cn } from "@/lib/utils";

/** The padding of a cell of a spec list. */
export const CELL = "px-(--spec-inset) py-stack";

/**
 * A ruled list of facts. `--label-column` is the width of its labels and `--spec-inset` the space beside
 * a cell's text; a list that isn't in a card sets its own.
 */
export function SpecList({ className, ...props }: ComponentProps<"dl">) {
    return (
        // The column rule is drawn on the list, so each row can still sit its label on the value's baseline.
        <dl
            className={cn(
                "grid divide-y sm:grid-cols-[var(--label-column)_minmax(0,1fr)] sm:bg-[linear-gradient(var(--border),var(--border))] sm:bg-size-[1px_100%] sm:bg-position-[var(--label-column)_0] sm:bg-no-repeat [--label-column:9rem] [--spec-inset:var(--spacing-card)]",
                className
            )}
            {...props}
        />
    );
}

/**
 * One row of a `SpecList`: its label in the first column, the value in the second. A value of `links`
 * carries its own hover and padding on each link, in place of the row's.
 */
export function Spec({
    label,
    links,
    className,
    children,
}: {
    label: string;
    links?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={cn("relative isolate grid sm:col-span-2 sm:grid-cols-subgrid sm:items-baseline", className)}>
            {!links && <DitherHover />}
            <dt
                className={cn(
                    CELL,
                    "font-mono text-xs uppercase tracking-widest text-muted-foreground max-sm:pb-0"
                )}
            >
                {label}
            </dt>
            <dd className={cn("min-w-0 text-base", !links && [CELL, "max-sm:pt-compact"])}>{children}</dd>
        </div>
    );
}
