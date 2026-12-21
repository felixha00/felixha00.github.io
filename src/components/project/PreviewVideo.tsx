"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * A silent loop over the main image, with a button to stop it. It plays while it is on screen, and with reduced
 * motion only once the visitor starts it.
 */
export function PreviewVideo({ src }: { src: string }) {
    const ref = useRef<HTMLVideoElement>(null);
    // What the visitor chose with the button. Until then the motion setting decides.
    const [choice, setChoice] = useState<"play" | "pause" | null>(null);
    const [started, setStarted] = useState(false);
    const reducedMotion = useReducedMotion();
    const shouldPlay = choice ? choice === "play" : !reducedMotion;

    useEffect(() => {
        const video = ref.current;
        if (!video || !shouldPlay) return;
        const observer = new IntersectionObserver(([{ isIntersecting }]) => {
            if (!isIntersecting) return video.pause();
            video.play().catch((error: DOMException) => {
                // Refused, such as in low power mode: the image stays and the button still works. Any other error
                // is a pause that came before the video had started, and it plays again once back on screen.
                if (error.name === "NotAllowedError") setChoice("pause");
            });
        });
        observer.observe(video);
        return () => {
            observer.disconnect();
            video.pause();
        };
    }, [shouldPlay]);

    return (
        <>
            <video
                ref={ref}
                aria-hidden
                tabIndex={-1}
                src={src}
                muted
                loop
                playsInline
                preload="none"
                onPlaying={() => setStarted(true)}
                className={cn(
                    "absolute inset-0 size-full bg-muted object-contain transition-opacity duration-300",
                    !started && "opacity-0"
                )}
            />
            <Button
                variant="secondary"
                size="icon"
                // Above the demo's button, which covers the whole image.
                className="absolute right-section bottom-section z-1"
                aria-label={shouldPlay ? "Pause preview" : "Play preview"}
                onClick={() => setChoice(shouldPlay ? "pause" : "play")}
            >
                {shouldPlay ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
            </Button>
        </>
    );
}
