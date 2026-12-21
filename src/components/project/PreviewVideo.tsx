"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useSavesData } from "@/hooks/use-saves-data";
import { cn } from "@/lib/utils";

/**
 * A silent loop over the main image, with a button to stop it. It plays while it is on screen, and with reduced
 * motion or data saving only once the visitor starts it.
 */
export function PreviewVideo({ src }: { src: string }) {
    const ref = useRef<HTMLVideoElement>(null);
    // Whether the visitor wants it to play, from the button. Until then their settings decide.
    const [choice, setChoice] = useState<boolean | null>(null);
    const [started, setStarted] = useState(false);
    const reducedMotion = useReducedMotion();
    const savesData = useSavesData();
    const shouldPlay = choice ?? (!reducedMotion && !savesData);

    useEffect(() => {
        const video = ref.current;
        if (!video || !shouldPlay) return;
        const observer = new IntersectionObserver(([{ isIntersecting }]) => {
            if (!isIntersecting) return video.pause();
            video.play().catch((error: DOMException) => {
                // Refused, such as in low power mode: the image stays and the button still works. Any other error
                // is a pause that came before the video had started, and it plays again once back on screen.
                if (error.name === "NotAllowedError") setChoice(false);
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
                onClick={() => setChoice(!shouldPlay)}
            >
                {shouldPlay ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
            </Button>
        </>
    );
}
