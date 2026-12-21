import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { Logo } from "@/components/common/Logo";
import { type Role, roleTitle } from "@/config/taxonomy";
import { siteCard, siteOwner, siteUrl } from "@/lib/site";

export const alt = siteCard.alt;
export const size = { width: siteCard.width, height: siteCard.height };
export const contentType = "image/png";

// NOTE: this renderer can't read WOFF2 or variable fonts, so Allo has a second file, for headline sizes. Rebuild it
// with `uvx --from fonttools --with brotli fonttools` and these commands:
// ttLib.woff2 decompress -o Allo.ttf AlloVariableSharp.woff2
// varLib.instancer Allo.ttf wght=400 opsz=32 -o Allo400.ttf
// subset Allo400.ttf --unicodes=U+0020-007E --output-file=Allo-Display-Latin.ttf
const allo = readFileSync(path.join(process.cwd(), "src/app/fonts/allo/Allo-Display-Latin.ttf"));
const geistSans = readFileSync(path.join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-Medium.ttf"));
const geistMono = readFileSync(path.join(process.cwd(), "node_modules/geist/dist/fonts/geist-mono/GeistMono-Regular.ttf"));

// The home page's hero art as `DitheredPhoto` draws it in dark mode, saved from its canvas at half the size it has here.
const goldfinch = `data:image/png;base64,${readFileSync(path.join(process.cwd(), "src/app/share-card/goldfinch.png")).toString("base64")}`;
const ART = { width: 720, height: 630 };

// NOTE: the dark theme's tokens from `globals.css` as sRGB, because this renderer reads neither CSS variables nor OKLCH.
const BACKGROUND = "#0a090d";
const FOREGROUND = "#fafafd";
const MUTED_FOREGROUND = "#a1a0a5";
const LINE = "rgba(245, 255, 255, 0.14)";
const ROLE_TEXT = "#060505";
const ROLES: Record<Role, { key: string; side: string; icon: string; paths: string[] }> = {
    designer: {
        key: "#ff5c68",
        side: "#b10000",
        icon: "#800000",
        paths: ["M22 6H2", "M22 18H2", "M6 2v20", "M18 2v20"],
    },
    engineer: {
        key: "#27d515",
        side: "#006300",
        icon: "#004200",
        paths: [
            "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z",
            "M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
            "M12 2v2M12 22v-2M17 20.66l-1-1.73M11 10.27 7 3.34M20.66 17l-1.73-1M3.34 7l1.73 1M14 12h8M2 12h2M20.66 7l-1.73 1M3.34 17l1.73-1M17 3.34l-1 1.73M11 13.73l-4 6.93",
        ],
    },
    maker: {
        key: "#00abff",
        side: "#0020cd",
        icon: "#000097",
        paths: [
            "M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42ZM7 16.5l-4.74-2.85M7 16.5l5-3M7 16.5v5.17",
            "M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3ZM17 16.5l-5-3M17 16.5l4.74-2.85M17 16.5v5.17",
            "M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8ZM12 8 7.26 5.15M12 8l4.74-2.85M12 13.5V8",
        ],
    },
};

const RAIL = 56;
const TICK_GAP = 14;

function Keycap({ role }: { role: Role }) {
    const { key, side, icon, paths } = ROLES[role];
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "10px 22px 12px 18px",
                borderRadius: 10,
                backgroundColor: key,
                boxShadow: `inset 0 2px 0 rgba(255, 255, 255, 0.22), 0 8px 0 ${side}`,
                color: ROLE_TEXT,
                fontFamily: "Geist",
                fontSize: 42,
                letterSpacing: "-0.025em",
            }}
        >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={icon} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {paths.map((d) => <path key={d} d={d} />)}
            </svg>
            {roleTitle(role)}
        </div>
    );
}

/** The ruler down the left edge of the site: a long mark every tenth step. */
function Ruler() {
    const ticks = Array.from({ length: Math.floor(size.height / TICK_GAP) }, (_, i) => i + 1);
    return (
        <svg width={RAIL} height={size.height} style={{ position: "absolute", left: 0, top: 0 }}>
            <path
                d={ticks.map((i) => `M${RAIL} ${i * TICK_GAP}h-${i % 10 === 0 ? 28 : 12}`).join("")}
                stroke={MUTED_FOREGROUND}
                strokeOpacity="0.55"
                strokeWidth="1.5"
            />
            <path d={`M${RAIL - 0.75} 0v${size.height}`} stroke={LINE} strokeWidth="1.5" />
        </svg>
    );
}

export default function Image() {
    return new ImageResponse(
        (
            <div
                style={{
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    width: "100%",
                    height: "100%",
                    padding: `56px 64px 56px ${RAIL + 56}px`,
                    backgroundColor: BACKGROUND,
                    color: FOREGROUND,
                }}
            >
                <img
                    src={goldfinch}
                    alt=""
                    {...ART}
                    style={{ position: "absolute", right: 0, top: 0, opacity: 0.4, imageRendering: "pixelated" }}
                />
                {/* Keeps the art off the name, as on the home page. */}
                <div
                    style={{
                        position: "absolute",
                        right: 0,
                        top: 0,
                        ...ART,
                        backgroundImage: `linear-gradient(to right, ${BACKGROUND} 12%, rgba(10, 9, 13, 0) 52%)`,
                    }}
                />
                <Ruler />

                <Logo width={107} height={60} fill={FOREGROUND} />

                <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
                    <div style={{ fontFamily: "Allo", fontSize: 184, lineHeight: 1, marginLeft: -10 }}>{siteOwner}</div>
                    <div style={{ display: "flex", gap: 20 }}>
                        <Keycap role="designer" />
                        <Keycap role="engineer" />
                        <Keycap role="maker" />
                    </div>
                </div>

                <div style={{ fontFamily: "Geist Mono", fontSize: 28, color: MUTED_FOREGROUND }}>
                    {new URL(siteUrl).host}
                </div>
            </div>
        ),
        {
            ...size,
            fonts: [
                { name: "Allo", data: allo, weight: 400, style: "normal" },
                { name: "Geist", data: geistSans, weight: 500, style: "normal" },
                { name: "Geist Mono", data: geistMono, weight: 400, style: "normal" },
            ],
        }
    );
}
