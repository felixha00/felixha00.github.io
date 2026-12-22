// How long the page has to be still to count as at rest, in milliseconds.
const REST = 120;

let lastScroll = -Infinity;

if (typeof window !== "undefined") {
    window.addEventListener("scroll", () => (lastScroll = performance.now()), { passive: true });
}

/**
 * Calls `callback` at once, or while the page is scrolling as soon as it rests. For what hovering starts: scrolling
 * moves things under a still pointer, and starting all of them stutters the scrolling. Returns the cancel.
 */
export function whenScrollRests(callback: () => void): () => void {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
        const left = lastScroll + REST - performance.now();
        if (left > 0) timer = setTimeout(check, left);
        else callback();
    };
    check();
    return () => clearTimeout(timer);
}
