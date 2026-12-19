import { type ReactNode, ViewTransition } from "react";

/** The type of a navigation from one project to the next. */
export const NEXT_PROJECT = "next-project";

/** Wipes a project page in from the rail, or fades it in over another project. The motion is in globals.css. */
export function ProjectPageTransition({ children }: { children: ReactNode }) {
    return (
        <ViewTransition enter={{ [NEXT_PROJECT]: "project-fade", default: "project-wipe" }} default="none">
            {children}
        </ViewTransition>
    );
}
