"use client";

import { motion, useAnimation } from "motion/react";
import type { HTMLAttributes } from "react";
import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";

import { ROLE_ICON_PATHS } from "@/config/role-icons";
import { cn } from "@/lib/utils";
import type { IconHandle } from "./IconHandle";

interface BoxesIconProps extends HTMLAttributes<HTMLDivElement> {
    size?: number;
}

const BoxesIcon = forwardRef<IconHandle, BoxesIconProps>(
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
                    style={{ overflow: "visible" }}
                    viewBox="0 0 24 24"
                    width={size}
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <motion.path
                        animate={controls}
                        d={ROLE_ICON_PATHS.maker[0]}
                        variants={{
                            normal: { translateX: 0, translateY: 0 },
                            animate: { translateX: -1.5, translateY: 1.5 },
                        }}
                    />
                    <motion.path
                        animate={controls}
                        d={ROLE_ICON_PATHS.maker[1]}
                        variants={{
                            normal: { translateX: 0, translateY: 0 },
                            animate: { translateX: 1.5, translateY: 1.5 },
                        }}
                    />
                    <motion.path
                        animate={controls}
                        d={ROLE_ICON_PATHS.maker[2]}
                        variants={{
                            normal: { translateX: 0, translateY: 0 },
                            animate: { translateX: 0, translateY: -1.5 },
                        }}
                    />
                </svg>
            </div>
        );
    }
);

BoxesIcon.displayName = "BoxesIcon";

export { BoxesIcon };
