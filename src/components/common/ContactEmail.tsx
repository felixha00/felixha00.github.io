"use client";

import { type CSSProperties, useState } from "react";
import { CheckIcon, CopyIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCopied } from "@/hooks/use-copied";
import { focusOnMount } from "@/lib/focus-on-mount";
import { useContact } from "@/live/use-contact";

// NOTE: also in Sanity as a home page link. Fixed here, because this has to work when loading data fails.
const LINKEDIN = "https://www.linkedin.com/in/felixha00/";

/** Felix's email behind a press, so that scrapers reading the page don't find it. */
export function ContactEmail() {
    const [attempt, setAttempt] = useState(0);
    const [buttonWidth, setButtonWidth] = useState(0);
    if (attempt === 0) {
        return (
            <Button
                size="lg"
                variant="outline"
                onClick={(event) => {
                    setButtonWidth(event.currentTarget.offsetWidth);
                    setAttempt(1);
                }}
            >
                <EnvelopeSimpleIcon data-icon="inline-start" />
                Show email
            </Button>
        );
    }
    // Keyed, so trying again asks again.
    return <Address key={attempt} buttonWidth={buttonWidth} onRetry={() => setAttempt(attempt + 1)} />;
}

function Address({ buttonWidth, onRetry }: { buttonWidth: number; onRetry: () => void }) {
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
    return <Revealed email={`${data.user}@${data.domain}`} buttonWidth={buttonWidth} />;
}

/** The address, which widens out of the `buttonWidth` pixels of the button it replaces. */
function Revealed({ email, buttonWidth }: { email: string; buttonWidth: number }) {
    const { copied, copy } = useCopied();

    return (
        <div className="flex flex-wrap items-center gap-cluster">
            <Button
                asChild
                size="lg"
                className="email-reveal normal-case"
                style={{ "--revealed-from": `${buttonWidth}px` } as CSSProperties}
            >
                {/* Takes the focus from the button it replaces. */}
                <a ref={focusOnMount} href={`mailto:${email}`}>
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
