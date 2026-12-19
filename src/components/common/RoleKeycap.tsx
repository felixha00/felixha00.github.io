import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const ROLES = {
    designer: { initial: "D", className: "bg-role-designer role-keycap-sm-designer" },
    engineer: { initial: "E", className: "bg-role-engineer role-keycap-sm-engineer" },
    maker: { initial: "M", className: "bg-role-maker role-keycap-sm-maker" },
} as const;

export const isRole = (role: string): role is keyof typeof ROLES => role in ROLES;

export const roleTitle = (role: string) => role.charAt(0).toUpperCase() + role.slice(1);

/** The small round key that marks a role. Put the role's name next to it or in `title`. */
export function RoleKeycap({
    role,
    ...props
}: { role: keyof typeof ROLES } & Pick<ComponentProps<"span">, "title" | "aria-hidden">) {
    return (
        <span
            {...props}
            className={cn(
                "inline-flex size-4 shrink-0 items-center justify-center rounded-full text-role-text font-mono text-4xs font-bold",
                ROLES[role].className
            )}
        >
            {ROLES[role].initial}
        </span>
    );
}
