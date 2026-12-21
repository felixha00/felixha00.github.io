import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SHEET_NAME, SHEET_ROW } from "./sheet";

/** Text in a `PressableRow` that is quieter than its name, before and after the row inverts. */
export const ROW_QUIET =
    "text-muted-foreground transition-colors duration-200 group-hover/row:text-background/70 group-focus-visible/row:text-background/70 group-active/row:text-background/70";

/** The first cell of a row in a list of links. */
export function RowName({ children }: { children: ReactNode }) {
    return (
        <span className={cn(SHEET_NAME, "font-display text-xl leading-tight wrap-anywhere lg:content-center lg:py-gutter")}>
            {children}
        </span>
    );
}

type PressableRowProps<Element extends ElementType> = {
    /** The element that is pressed, such as a link or a `summary`. */
    as: Element;
    name: ReactNode;
    /** Shown at the end of the row. */
    icon: ReactNode;
    children: ReactNode;
} & Omit<ComponentProps<Element>, "as" | "name" | "children">;

/**
 * A row of the sheet that is pressed as a whole: its name, what it leads to, and an icon at the end.
 * Inverts to ink like the hero's category cards, for the keyboard too. From `lg` up the children sit on
 * four columns, the same lines as the figures, and take all four unless they say otherwise. The icon
 * shares the last one.
 */
export function PressableRow<Element extends ElementType>({
    as,
    name,
    icon,
    children,
    className,
    ...props
}: PressableRowProps<Element>) {
    const Row: ElementType = as;

    return (
        <Row
            className={cn(
                SHEET_ROW,
                "group/row gap-y-compact max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:py-gutter outline-none transition-colors duration-200 hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background active:bg-foreground active:text-background",
                className
            )}
            {...props}
        >
            <RowName>{name}</RowName>
            <span className="contents lg:col-span-4 lg:grid lg:grid-cols-4 lg:items-center lg:gap-x-section lg:px-gutter">
                <span className="text-sm max-lg:row-start-2 max-lg:px-gutter lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:grid lg:grid-cols-subgrid lg:items-baseline lg:py-stack lg:pr-columns-wide lg:*:col-span-4">
                    {children}
                </span>
                <span className="self-center max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1 max-lg:mr-gutter lg:col-start-4 lg:row-start-1 lg:justify-self-end">
                    {icon}
                </span>
            </span>
        </Row>
    );
}
