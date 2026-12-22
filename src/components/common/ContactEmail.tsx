"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCopied } from "@/hooks/use-copied";
import { focusOnMount } from "@/lib/focus-on-mount";
import { useContact } from "@/live/use-contact";

// NOTE: also in Sanity as a home page link. Fixed here, because this has to work when loading data fails.
const LINKEDIN = "https://www.linkedin.com/in/felixha00/";

/** Where a button sits in the layout. Unlike its client rect, this holds while the page scrolls or a sheet slides in. */
type Place = { left: number; top: number; width: number };

const placeOf = ({ offsetLeft, offsetTop, offsetWidth }: HTMLElement): Place => ({
    left: offsetLeft,
    top: offsetTop,
    width: offsetWidth,
});

/** Felix's email behind a press, so that scrapers reading the page don't find it. */
export function ContactEmail() {
    const [attempt, setAttempt] = useState(0);
    const [button, setButton] = useState<Place | null>(null);
    if (!button) {
        return (
            <Button
                size="lg"
                variant="outline"
                onClick={(event) => {
                    setButton(placeOf(event.currentTarget));
                }}
            >
                <EnvelopeSimpleIcon data-icon="inline-start" />
                Show email
            </Button>
        );
    }
    // Keyed, so trying again asks again.
    return <Address key={attempt} button={button} onRetry={() => setAttempt(attempt + 1)} />;
}

function Address({ button, onRetry }: { button: Place; onRetry: () => void }) {
    const { data, unavailable } = useContact();

    if (unavailable) {
        return (
            <div role="alert" className="flex flex-wrap items-center gap-x-cluster gap-y-compact text-sm">
                The email didn&apos;t load.
                <Button size="sm" variant="outline" onClick={onRetry}>Try again</Button>
                <Button asChild size="sm" variant="link">
                    <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">Message me on LinkedIn</a>
                </Button>
            </div>
        );
    }
    if (!data) {
        return (
            <Button size="lg" variant="outline" disabled>
                <Spinner data-icon="inline-start" />
                Show email
            </Button>
        );
    }
    return <Revealed email={`${data.user}@${data.domain}`} button={button} />;
}

/** The address, which travels and widens out of the `button` it replaces, wherever the layout puts it. */
function Revealed({ email, button }: { email: string; button: Place }) {
    const { copied, copy } = useCopied();
    const address = useRef<HTMLAnchorElement>(null);

    // Before the first paint, so the address is never seen away from the button.
    useLayoutEffect(() => {
        if (!address.current) return;
        const { left, top } = placeOf(address.current);
        const { style } = address.current;
        style.setProperty("--revealed-x", `${button.left - left}px`);
        style.setProperty("--revealed-y", `${button.top - top}px`);
        style.setProperty("--revealed-width", `${button.width}px`);
        // Takes the focus from the button it replaces.
        focusOnMount(address.current);
    }, [button]);

    return (
        <div className="flex flex-wrap items-center gap-cluster">
            <Button asChild size="lg" className="email-reveal normal-case">
                <a ref={address} href={`mailto:${email}`}>
                    <EnvelopeSimpleIcon data-icon="inline-start" />
                    {email}
                </a>
            </Button>
            <Button
                size="lg"
                variant="outline"
                // Follows the address, so it doesn't wait alone beside a gap.
                className="motion-safe:animate-in fade-in fill-mode-backwards animation-delay-150"
                onClick={() => copy(email)}
            >
                {copied ? <CheckIcon data-icon="inline-start" className="tick-draw" /> : <CopyIcon data-icon="inline-start" />}
                {copied ? "Copied" : "Copy"}
            </Button>
            <span role="status" className="sr-only">{copied && "Email copied"}</span>
        </div>
    );
}
