"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type CardClipState = {
    playing: boolean;
    /** Whether it should play but has no picture to show yet. */
    loading: boolean;
    setReady: (ready: boolean) => void;
    toggle: () => void;
    /** For when the browser refuses to play it or it can't load. */
    stop: () => void;
};

/**
 * Whether a card's clip plays. It follows `auto`, such as hovering, until the visitor uses the button: pausing keeps
 * it still, and playing goes back to following, or keeps it going when nothing else would play it.
 */
export function useCardClip(auto: boolean): CardClipState {
    const [choice, setChoice] = useState<boolean | null>(null);
    const [ready, setReady] = useState(false);
    const playing = choice ?? auto;
    return {
        playing,
        loading: playing && !ready,
        setReady,
        toggle: () => setChoice(playing ? false : auto ? null : true),
        stop: () => setChoice(false),
    };
}

/** A silent loop over a card's image. Mounted only while shown, so a clip is downloaded once somebody asks for it. */
export function CardClip({ src, clip }: { src: string; clip: CardClipState }) {
    return <AnimatePresence>{clip.playing && <Clip src={src} onReadyChange={clip.setReady} onFail={clip.stop} />}</AnimatePresence>;
}

type ClipProps = {
    src: string;
    onReadyChange: (ready: boolean) => void;
    onFail: () => void;
};

function Clip({ src, onReadyChange, onFail }: ClipProps) {
    const ref = useRef<HTMLVideoElement>(null);
    // The image stays until there is a picture to fade to, also when the clip can't load.
    const [started, setStarted] = useState(false);

    const onRefused = useEffectEvent((error: DOMException) => {
        // Such as in low power mode; the button still works. Any other error is the clip going away before it
        // started, or not loading, which `onError` handles.
        if (error.name === "NotAllowedError") onFail();
    });

    useEffect(() => {
        ref.current?.play().catch((error: DOMException) => onRefused(error));
    }, []);

    // Only once it is gone: a clip that is still fading out when it is asked for again never stopped playing.
    useEffect(() => () => onReadyChange(false), [onReadyChange]);

    return (
        <motion.video
            ref={ref}
            aria-hidden
            tabIndex={-1}
            src={src}
            muted
            loop
            playsInline
            onPlaying={() => {
                setStarted(true);
                onReadyChange(true);
            }}
            onWaiting={() => onReadyChange(false)}
            onError={onFail}
            className="absolute inset-0 size-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: started ? 1 : 0 }}
            // Short, because by now the clip shows something else than the image it fades to.
            exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        />
    );
}

/** Shows that a card has a clip and whether it is loading, and plays or pauses it. The same button as on the project page's preview. */
export function CardClipButton({ clip, title }: { clip: CardClipState; title: string }) {
    return (
        <Button
            variant="secondary"
            size="icon"
            // The hit area is larger than the button, because a miss opens the project.
            className="absolute left-card bottom-card before:absolute before:-inset-inline"
            aria-label={`${clip.playing ? "Pause" : "Play"} preview of ${title}`}
            onClick={clip.toggle}
        >
            {clip.loading && (
                // Appears late, so it doesn't flash when the clip loads at once.
                <span className="absolute inset-0 grid animate-in place-items-center fade-in fill-mode-backwards delay-150">
                    <Spinner aria-hidden className="size-7" />
                </span>
            )}
            {clip.playing ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
        </Button>
    );
}
