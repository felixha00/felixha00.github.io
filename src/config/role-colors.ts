import type { Role } from "./taxonomy";

/** The classes that give each role its colour. */
export const ROLE_COLORS: Record<Role, { background: string; icon: string; smallKey: string }> = {
    designer: {
        background: "bg-role-designer",
        icon: "text-role-designer-icon",
        smallKey: "role-keycap-sm-designer",
    },
    engineer: {
        background: "bg-role-engineer",
        icon: "text-role-engineer-icon",
        smallKey: "role-keycap-sm-engineer",
    },
    maker: {
        background: "bg-role-maker",
        icon: "text-role-maker-icon",
        smallKey: "role-keycap-sm-maker",
    },
};
