/**
 * A dithered highlight behind the element it is directly inside, shown while that is hovered by a
 * mouse. The parent needs `relative isolate`.
 */
export function DitherHover() {
    return (
        <div
            aria-hidden
            // The mask is the Bayer pattern at 50%, a checkerboard, with the 2px dots of `DitheredIcon`.
            className="pointer-events-none absolute inset-0 -z-10 bg-muted mask-[repeating-conic-gradient(black_0_25%,transparent_0_50%)] mask-size-[4px_4px] opacity-0 transition-opacity [@media(hover:hover)]:[:hover>&]:opacity-100"
        />
    );
}
