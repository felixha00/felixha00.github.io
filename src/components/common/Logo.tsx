import type { ComponentProps } from "react";

/** The FH mark in the current text colour. */
export function Logo(props: ComponentProps<"svg">) {
    return (
        <svg role="img" aria-label="Logo" viewBox="0 0 667.62 374.67" fill="currentColor" {...props}>
            <path d="M587.52,298.91l55.45,75.76h-169.12c6.84-25.54,39.74-148.27,45.83-171.01l-150.49,25.9-38.89,145.11h-93.36l34.34-128.25-150.48,25.9-27.41,102.35H0L80.1,75.73,24.64,0h265.04s165.28,0,165.28,0l-31.63,118.05-97.89,16.85,16.88-62.99L290.82,1.56l-21.88,81.59h-97.44c-6.19,23.09-22.46,83.77-28.42,106.02l398.87-68.66L574.23,0h93.39l-80.1,298.9Z" />
        </svg>
    );
}
