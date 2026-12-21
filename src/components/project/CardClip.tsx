"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

/** A silent loop over a card's image. Mounted only while shown, so a clip is downloaded once somebody asks for it. */
export function CardClip({ src, show }: { src: string; show: boolean }) {
    return <AnimatePresence>{show && <Clip src={src} />}</AnimatePresence>;
}

function Clip({ src }: { src: string }) {
    // The image stays until there is a picture to fade to, also when the clip can't load.
    const [playing, setPlaying] = useState(false);

    return (
        <motion.video
            aria-hidden
            tabIndex={-1}
            src={src}
            muted
            loop
            autoPlay
            playsInline
            onPlaying={() => setPlaying(true)}
            className="absolute inset-0 size-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: playing ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        />
    );
}
