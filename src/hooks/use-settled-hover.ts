import { type PointerEvent, useEffect, useRef, useState } from "react";
import { whenScrollRests } from "@/lib/scroll-rest";

/** Whether the element with `hoverProps` is hovered, leaving out what only scrolls past under the pointer. */
export function useSettledHover() {
    const [hovered, setHovered] = useState(false);
    const cancelRef = useRef<(() => void) | undefined>(undefined);

    useEffect(() => () => cancelRef.current?.(), []);

    const hoverProps = {
        onPointerEnter: (event: PointerEvent) => {
            // Touch taps have no hover to end, so they would leave it stuck on.
            if (event.pointerType === "touch") return;
            cancelRef.current?.();
            cancelRef.current = whenScrollRests(() => setHovered(true));
        },
        onPointerLeave: () => {
            cancelRef.current?.();
            setHovered(false);
        },
    };

    return { hovered, hoverProps };
}
