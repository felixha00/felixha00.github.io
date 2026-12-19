import { ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import type { ComponentProps } from "react";

const isOnThisSite = (href: string) => href.startsWith("/");

/** A `SectionLink` that is part of text. */
export const TEXT_LINK =
    "rounded-xs underline decoration-foreground/30 decoration-1 underline-offset-4 outline-none transition-colors hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** A link from Sanity: a path on this site, or an address that opens in a new tab. */
export function SectionLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
    if (isOnThisSite(href)) return <Link href={href} {...props} />;
    return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
}

/** The arrow of a `SectionLink`: it points out of the page when the link leaves the site. */
export function LinkArrow({ href, ...props }: ComponentProps<typeof ArrowRightIcon> & { href: string }) {
    const Arrow = isOnThisSite(href) ? ArrowRightIcon : ArrowUpRightIcon;
    return <Arrow {...props} />;
}
