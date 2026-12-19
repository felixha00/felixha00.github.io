"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { arrivedByTraversal } from "@/lib/last-navigation";

const RestoredPageContext = createContext(false);

/** Tells everything that mounts with a page whether the page came back. Part of `PageTransition`. */
export function RestoredPage({ children }: { children: ReactNode }) {
    const [restoring, setRestoring] = useState(arrivedByTraversal);

    // Over after the first frame, so whatever the visitor brings in later, like a filter's results, plays.
    // NOTE: not in the effect itself, because that can run before components that measure first have mounted.
    useEffect(() => {
        const frame = requestAnimationFrame(() => setRestoring(false));
        return () => cancelAnimationFrame(frame);
    }, []);

    return <RestoredPageContext.Provider value={restoring}>{children}</RestoredPageContext.Provider>;
}

/** Whether this component mounted as part of a page that came back, and should skip its entrance. Never changes. */
export function useRestoredPage() {
    const restoring = useContext(RestoredPageContext);
    const [restored] = useState(restoring);
    return restored;
}
