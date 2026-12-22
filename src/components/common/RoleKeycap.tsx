import type { ComponentProps } from "react";
import { ROLE_COLORS } from "@/config/role-colors";
import { roleTitle, type Role } from "@/config/taxonomy";
import { cn } from "@/lib/utils";

/** The small round key that marks a role. Put the role's name next to it or in `title`. */
export function RoleKeycap({
    role,
    ...props
}: { role: Role } & Pick<ComponentProps<"span">, "title" | "aria-hidden">) {
    return (
        <span
            {...props}
            className={cn(
                "role-keycap-sm inline-flex size-4 shrink-0 items-center justify-center rounded-full text-role-text font-mono text-4xs font-bold",
                ROLE_COLORS[role].background,
                ROLE_COLORS[role].smallKey
            )}
        >
            {roleTitle(role)[0]}
        </span>
    );
}
