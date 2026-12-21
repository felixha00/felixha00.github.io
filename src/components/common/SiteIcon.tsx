import { GlobeIcon } from "@phosphor-icons/react/ssr";
import { fetchFavicon } from "@/live/favicon";

/** The favicon of the site a link leads to, or a globe when it has none. Decorative: name the site beside it. */
export async function SiteIcon({ url }: { url?: string | null }) {
    const icon = url && (await fetchFavicon(url));
    if (!icon) return <GlobeIcon aria-hidden className="size-5 shrink-0" />;

    return (
        // On white in both themes and on inverted rows, because many favicons are dark and see-through.
        <span className="flex size-5 shrink-0 items-center justify-center rounded-xs bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- NOTE: a small data URL, which next/image can't improve. */}
            <img src={icon} alt="" width={16} height={16} className="size-4 object-contain" />
        </span>
    );
}
