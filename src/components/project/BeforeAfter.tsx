"use client";

import { type ReactNode, useState } from "react";
import { ArrowsHorizontalIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";

/** Two images on top of each other with a draggable divider. The slider under it also takes arrow keys. */
export function BeforeAfter({ before, after }: { before: ReactNode; after: ReactNode }) {
    const [position, setPosition] = useState(50);

    return (
        <div className="relative overflow-hidden rounded-lg bg-muted">
            {after}
            <div
                className="absolute inset-0 *:size-full *:object-cover"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
                {before}
            </div>
            {/* pan-y keeps the page scrollable when a touch starts on the image. */}
            <input
                type="range"
                min={0}
                max={100}
                value={position}
                onChange={(event) => setPosition(Number(event.target.value))}
                aria-label="Compare before and after"
                aria-valuetext={`${position}% before`}
                className="peer absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 w-px bg-background peer-focus-visible:[&>span]:ring-3 peer-focus-visible:[&>span]:ring-ring"
                style={{ left: `${position}%` }}
            >
                <span className="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-background text-foreground shadow-md">
                    <ArrowsHorizontalIcon />
                </span>
            </div>
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between p-stack"
            >
                <Badge variant="secondary">Before</Badge>
                <Badge variant="secondary">After</Badge>
            </div>
        </div>
    );
}
