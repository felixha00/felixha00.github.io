import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// How long the page has to rest before anything plays, in milliseconds. Scrolling past downloads nothing.
const DWELL = 800;
// The share of an element that has to be on screen for it to play.
const MIN_VISIBLE = 0.5;
// Elements this close to equally far from the middle are in one row, in CSS pixels.
const SAME_ROW = 1;

const NO_HOVER_QUERY = "(hover: none)";

type SetPlays = (plays: boolean) => void;

const candidates = new Map<Element, SetPlays>();
let dwellTimer: ReturnType<typeof setTimeout> | undefined;

function isVisible(element: Element) {
    const { top, bottom, height } = element.getBoundingClientRect();
    return height > 0 && Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= height * MIN_VISIBLE;
}

/** Plays the visible row nearest to the middle of the screen, and stops the others. */
function playMiddleRow() {
    const visible = Array.from(candidates.keys(), (element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return { element, distance: Math.abs((top + bottom - window.innerHeight) / 2) };
    }).filter(({ element }) => isVisible(element));
    const nearest = Math.min(...visible.map(({ distance }) => distance));
    const playing = new Set(
        visible.filter(({ distance }) => distance - nearest <= SAME_ROW).map(({ element }) => element)
    );
    candidates.forEach((setPlays, element) => setPlays(playing.has(element)));
}

function restartDwell() {
    clearTimeout(dwellTimer);
    dwellTimer = setTimeout(playMiddleRow, DWELL);
}

function onMove() {
    candidates.forEach((setPlays, element) => {
        if (!isVisible(element)) setPlays(false);
    });
    restartDwell();
}

function addCandidate(element: Element, setPlays: SetPlays) {
    if (candidates.size === 0) {
        window.addEventListener("scroll", onMove, { passive: true });
        window.addEventListener("resize", onMove);
    }
    candidates.set(element, setPlays);
    restartDwell();

    return () => {
        candidates.delete(element);
        setPlays(false);
        // The others may have moved into its place.
        restartDwell();
        if (candidates.size > 0) return;
        clearTimeout(dwellTimer);
        window.removeEventListener("scroll", onMove);
        window.removeEventListener("resize", onMove);
    };
}

function subscribe(onChange: () => void) {
    const query = window.matchMedia(NO_HOVER_QUERY);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function canAutoplay() {
    // Only Chromium has `connection`.
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    return window.matchMedia(NO_HOVER_QUERY).matches && !connection?.saveData;
}

/**
 * Stands in for hovering on screens without it: `plays` turns true once the page has stopped scrolling with `ref`'s
 * element nearest to the middle, and false when it leaves the screen or another one takes over. Always false where
 * hovering works, and when the visitor saves data.
 */
export function useAutoplayInView<T extends Element>(enabled: boolean) {
    const ref = useRef<T>(null);
    const [plays, setPlays] = useState(false);
    const active = useSyncExternalStore(subscribe, canAutoplay, () => false) && enabled;

    useEffect(() => {
        if (active && ref.current) return addCandidate(ref.current, setPlays);
    }, [active]);

    return { ref, plays };
}
