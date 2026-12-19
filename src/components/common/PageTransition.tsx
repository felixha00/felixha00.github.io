import { type ReactNode, ViewTransition } from "react";
import { RestoredPage } from "./RestoredPage";

/** The type of a navigation from one project to the next. */
export const NEXT_PROJECT = "next-project";

const ENTER = {
    fade: "page-fade",
    // Between two projects it fades, because their nameplates share a place.
    wipe: { [NEXT_PROJECT]: "page-fade", default: "page-wipe" },
};

/**
 * Animates a page in when a link leads to it. Wrap the page's outermost element, or content that replaces a
 * Suspense fallback. The motion is in globals.css. Back and forward bring the page back finished, because iOS
 * Safari already shows it while swiping.
 */
export function PageTransition({
    enter = "fade",
    children,
}: {
    /** `wipe` uncovers the page from the rail. */
    enter?: keyof typeof ENTER;
    children: ReactNode;
}) {
    return (
        <RestoredPage>
            <ViewTransition enter={ENTER[enter]} default="none">
                {children}
            </ViewTransition>
        </RestoredPage>
    );
}
