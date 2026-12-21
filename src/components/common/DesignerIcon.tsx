"use client";

import type { Transition } from "motion/react";
import { motion, useAnimation } from "motion/react";
import type { HTMLAttributes } from "react";
import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";

import { ROLE_ICON_PATHS } from "@/config/role-icons";
import { cn } from "@/lib/utils";
import type { IconHandle } from "./IconHandle";

interface FrameIconProps extends HTMLAttributes<HTMLDivElement> {
    size?: number;
}

const DEFAULT_TRANSITION: Transition = {
    type: "spring",
    stiffness: 160,
    damping: 17,
    mass: 1,
};

const FrameIcon = forwardRef<IconHandle, FrameIconProps>(
    ({ onMouseEnter, onMouseLeave, className, size = 28, ...props }, ref) => {
        const controls = useAnimation();
        const isControlledRef = useRef(false);

        useImperativeHandle(ref, () => {
            isControlledRef.current = true;

            return {
                startAnimation: () => controls.start("animate"),
                stopAnimation: () => controls.start("normal"),
            };
        });

        const handleMouseEnter = useCallback(
            (e: React.MouseEvent<HTMLDivElement>) => {
                if (isControlledRef.current) {
                    onMouseEnter?.(e);
                } else {
                    controls.start("animate");
                }
            },
            [controls, onMouseEnter]
        );

        const handleMouseLeave = useCallback(
            (e: React.MouseEvent<HTMLDivElement>) => {
                if (isControlledRef.current) {
                    onMouseLeave?.(e);
                } else {
                    controls.start("normal");
                }
            },
            [controls, onMouseLeave]
        );

        return (
            <div
                className={cn(className)}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                {...props}
            >
                <svg
                    fill="none"
                    height={size}
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    width={size}
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <motion.path
                        animate={controls}
                        transition={DEFAULT_TRANSITION}
                        variants={{
                            animate: { translateY: -4 },
                            normal: {
                                translateX: 0,
                                rotate: 0,
                                translateY: 0,
                            },
                        }}
                        d={ROLE_ICON_PATHS.designer[0]}
                    />
                    <motion.path
                        animate={controls}
                        transition={DEFAULT_TRANSITION}
                        variants={{
                            animate: { translateY: 4 },
                            normal: {
                                translateX: 0,
                                rotate: 0,
                                translateY: 0,
                            },
                        }}
                        d={ROLE_ICON_PATHS.designer[1]}
                    />
                    <motion.path
                        animate={controls}
                        transition={DEFAULT_TRANSITION}
                        variants={{
                            animate: { translateX: -4 },
                            normal: {
                                translateX: 0,
                                rotate: 0,
                                translateY: 0,
                            },
                        }}
                        d={ROLE_ICON_PATHS.designer[2]}
                    />
                    <motion.path
                        animate={controls}
                        transition={DEFAULT_TRANSITION}
                        variants={{
                            animate: { translateX: 4 },
                            normal: {
                                translateX: 0,
                                rotate: 0,
                                translateY: 0,
                            },
                        }}
                        d={ROLE_ICON_PATHS.designer[3]}
                    />
                </svg>
            </div>
        );
    }
);

FrameIcon.displayName = "FrameIcon";

export { FrameIcon };
