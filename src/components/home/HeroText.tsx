"use client";

import React, { useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

import { FrameIcon } from "@/components/common/DesignerIcon";
import { CogIcon } from "@/components/common/EngineerIcon";
import { BoxesIcon } from "@/components/common/MakerIcon";

import { roleTitle, type Role } from "@/config/taxonomy";
import { cn } from "@/lib/utils";
import { useRestoredPage } from "@/components/common/RestoredPage";

type IconHandle = { startAnimation: () => void; stopAnimation: () => void };

function spawnConfetti(role: Role, e: React.MouseEvent | React.PointerEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  window.dispatchEvent(
    new CustomEvent("confetti:spawn", {
      detail: { role, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    })
  );
}

const SHADOW_REST = 4;
const SHADOW_PRESS = 1;
const KEY_TRAVEL = SHADOW_REST - SHADOW_PRESS; // 3px

const pressSpring = { type: "spring", stiffness: 400, damping: 17, mass: 0.3 } as const;

// Single progress value drives both y-travel and shadow depth in lockstep
function useKeycapPress(role: Role) {
    const progress = useMotionValue(0);
    const y = useTransform(progress, [0, 1], [0, KEY_TRAVEL]);
    const boxShadow = useTransform(progress, (p) => {
        const depth = SHADOW_REST - p * (SHADOW_REST - SHADOW_PRESS);
        return `inset 0 1px 0 oklch(1 0 0 / 0.22), 0 ${depth.toFixed(2)}px 0 var(--role-${role}-shadow)`;
    });
    return {
        y,
        boxShadow,
        press: () => animate(progress, 1, pressSpring),
        release: () => animate(progress, 0, pressSpring),
    };
}

// Share of the hero art's dots that stay behind the text. On each phrase rather than on the whole
// paragraph, so the cleared area follows the lines.
const ART_BEHIND_TEXT = 0.08;

const ICONS: Record<Role, React.ComponentType<React.ComponentProps<typeof FrameIcon>>> = {
    designer: FrameIcon,
    engineer: CogIcon,
    maker: BoxesIcon,
};

const KEY_COLORS: Record<Role, { key: string; icon: string }> = {
    designer: { key: "bg-role-designer", icon: "text-role-designer-icon" },
    engineer: { key: "bg-role-engineer", icon: "text-role-engineer-icon" },
    maker: { key: "bg-role-maker", icon: "text-role-maker-icon" },
};

// How long an icon moves without a hover to end it, in milliseconds.
const TAP_DURATION = 2000;
const ENTRANCE_DURATION = 800;

/** A role as a key to press: its icon moves on hover and tap, and pressing it throws confetti. */
function RolePhrase({
    role,
    entrance,
    before,
    after,
}: {
    role: Role;
    entrance: React.ComponentProps<typeof motion.span>;
    before?: string;
    after?: string;
}) {
    const restored = useRestoredPage();
    const iconRef = useRef<IconHandle>(null);
    const stopTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const { y, boxShadow, press, release } = useKeycapPress(role);
    const RoleIcon = ICONS[role];

    const stop = () => {
        clearTimeout(stopTimer.current);
        iconRef.current?.stopAnimation();
    };
    const play = () => {
        clearTimeout(stopTimer.current);
        iconRef.current?.startAnimation();
    };
    const playFor = (duration: number) => {
        play();
        stopTimer.current = setTimeout(stop, duration);
    };

    return (
        <motion.span
            data-dither-clear={ART_BEHIND_TEXT}
            className="inline-block"
            {...entrance}
            // NOTE: motion reports an entrance as complete even when it was skipped.
            onAnimationComplete={() => {
                if (!restored) playFor(ENTRANCE_DURATION);
            }}
        >
            {before}
            <motion.span className="relative inline-block" style={{ y }}>
                <motion.span
                    className={cn(
                        "inline-flex items-center gap-inline rounded px-cluster py-nudge text-role-text font-medium cursor-default select-none leading-tight",
                        KEY_COLORS[role].key
                    )}
                    style={{ boxShadow }}
                    onMouseEnter={play}
                    onMouseLeave={stop}
                    onPointerDown={press}
                    onPointerUp={release}
                    onPointerLeave={release}
                    onPointerCancel={release}
                    onClick={(e) => {
                        playFor(TAP_DURATION);
                        spawnConfetti(role, e);
                    }}
                >
                    <RoleIcon ref={iconRef} size={20} className={KEY_COLORS[role].icon} />
                    {roleTitle(role)}
                </motion.span>
            </motion.span>
            {after}
        </motion.span>
    );
}

export default function HeroText() {
    const restored = useRestoredPage();
    /** Brings a phrase in from just below. Times are in seconds. */
    const rise = (delay: number, duration: number) => ({
        initial: restored ? (false as const) : { y: 10, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        transition: { delay, duration, ease: [0.16, 1, 0.3, 1] as const },
    });

    return (
        <div className="flex flex-col gap-section">
            <h1 className="text-5xl md:text-6xl font-normal font-display">
                <motion.span
                    data-dither-clear={ART_BEHIND_TEXT}
                    className="inline-block"
                    {...rise(0.05, 0.4)}
                >
                    Hi,
                </motion.span>
                {" "}
                <motion.span
                    data-dither-clear={ART_BEHIND_TEXT}
                    className="inline-block"
                    {...rise(0.14, 0.4)}
                >
                    I&apos;m Felix.
                </motion.span>
            </h1>

            <div className="text-xl md:text-2xl max-w-xl leading-relaxed tracking-tight">
                <motion.span
                    data-dither-clear={ART_BEHIND_TEXT}
                    className="inline-block"
                    {...rise(0.26, 0.38)}
                >
                    I&apos;m a multidisciplinary
                </motion.span>
                {" "}
                <RolePhrase role="designer" entrance={rise(0.36, 0.35)} after="," />
                {" "}
                <RolePhrase role="engineer" entrance={rise(0.44, 0.35)} />
                {" "}
                <RolePhrase role="maker" entrance={rise(0.51, 0.35)} before="and " />
                {" "}
                <motion.span
                    data-dither-clear={ART_BEHIND_TEXT}
                    className="inline-block"
                    {...rise(0.58, 0.35)}
                >
                    based in <span>Toronto, Canada.</span>
                </motion.span>
            </div>
        </div>
    );
}
