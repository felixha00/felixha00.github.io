import type { ComponentProps } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * A card of the work column. Below `lg` the page is one column, and the card becomes a band across it, like the
 * nameplate above and the article's edge-to-edge images below: no corners, ring, shadow or edge light. The
 * column rules the bands apart.
 */
export function WorkCard({ className, ...props }: ComponentProps<typeof Card>) {
    return (
        <Card
            className={cn(
                "max-lg:rounded-none max-lg:shadow-none max-lg:ring-0 max-lg:after:hidden max-lg:*:[img:first-child]:rounded-t-none max-lg:*:[img:last-child]:rounded-b-none",
                className
            )}
            {...props}
        />
    );
}
