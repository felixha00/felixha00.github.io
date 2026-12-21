import type { Role } from "./taxonomy";

/**
 * The shapes of each role's icon, as stroked paths in a 24 by 24 box. The animated icons move the designer's and
 * maker's paths one by one, in this order.
 */
export const ROLE_ICON_PATHS = {
    designer: ["M22 6H2", "M22 18H2", "M6 2v20", "M18 2v20"],
    engineer: [
        "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z",
        "M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
        "M12 2v2",
        "M12 22v-2",
        "m17 20.66-1-1.73",
        "M11 10.27 7 3.34",
        "m20.66 17-1.73-1",
        "m3.34 7 1.73 1",
        "M14 12h8",
        "M2 12h2",
        "m20.66 7-1.73 1",
        "m3.34 17 1.73-1",
        "m17 3.34-1 1.73",
        "m11 13.73-4 6.93",
    ],
    maker: [
        "M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z m4.03 3.58 -4.74 -2.85 m4.74 2.85 5-3 m-5 3v5.17",
        "M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z m5 3-5-3 m5 3 4.74-2.85 M17 16.5v5.17",
        "M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z M12 8 7.26 5.15 m4.74 2.85 4.74-2.85 M12 13.5V8",
    ],
} as const satisfies Record<Role, readonly string[]>;
