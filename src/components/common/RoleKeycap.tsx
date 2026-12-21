import type { ComponentProps } from "react";
import { roleTitle, type Role } from "@/config/taxonomy";
import { cn } from "@/lib/utils";

const COLORS: Record<Role, string> = {
    designer: "bg-role-designer role-keycap-sm-designer",
    engineer: "bg-role-engineer role-keycap-sm-engineer",
    maker: "bg-role-maker role-keycap-sm-maker",
};

/** The small round key that marks a role. Put the role's name next to it or in `title`. */
export function RoleKeycap({
    role,
    ...props
}: { role: Role } & Pick<ComponentProps<"span">, "title" | "aria-hidden">) {
    return (
        <span
            {...props}
            className={cn(
                "inline-flex size-4 shrink-0 items-center justify-center rounded-full text-role-text font-mono text-4xs font-bold",
                COLORS[role]
            )}
        >
            {roleTitle(role)[0]}
        </span>
    );
}
