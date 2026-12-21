import { unstable_cache } from "next/cache";
import { cache } from "react";
import { fetchUpstreamBlob, orNull } from "./upstream";

const REVALIDATE_SECONDS = 60 * 60;
/** The icon becomes part of the page, so a huge one isn't worth it. */
const MAX_BYTES = 32 * 1024;

async function readFavicon(origin: string): Promise<string | null> {
    const icon = await orNull(fetchUpstreamBlob(origin, `${origin}/favicon.ico`));
    // Some sites answer with a page instead of an error.
    if (!icon?.type.startsWith("image/") || icon.size === 0 || icon.size > MAX_BYTES) return null;
    const [type] = icon.type.split(";");
    return `data:${type};base64,${Buffer.from(await icon.arrayBuffer()).toString("base64")}`;
}

// NOTE: caches the result and not the fetch, because Next only keeps successful fetches. A site without an icon
// would be asked again each time a page is renewed. `cache` shares it between the entries of one page.
const faviconOf = cache(unstable_cache(readFavicon, ["favicon"], { revalidate: REVALIDATE_SECONDS }));

/**
 * The icon of the site a link leads to, as a data URL, so visitors' browsers don't contact that site.
 * Null when it has none.
 * NOTE: asks the site itself and not an icon service. Those keep answering for a domain that is gone or has
 * changed hands, with whatever logo they saw last.
 */
export async function fetchFavicon(link: string): Promise<string | null> {
    const site = URL.parse(link);
    return site && /^https?:$/.test(site.protocol) ? faviconOf(site.origin) : null;
}
