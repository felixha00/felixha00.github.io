/**
 * The `bg-dither` highlight behind the element it is directly inside, shown while that is hovered by a
 * mouse or focused with the keyboard. The parent needs `relative isolate`; rounded corners carry over.
 */
export function DitherHover() {
    return (
        <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-dither opacity-0 transition-opacity [@media(hover:hover)]:[:hover>&]:opacity-100 [:focus-visible>&]:opacity-100"
        />
    );
}
