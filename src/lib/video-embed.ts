/** The privacy-friendly player address of a YouTube or Vimeo link, or null for other sites. */
export function getVideoEmbedUrl(link: string, { autoplay = false } = {}) {
    const address = playerAddress(link);
    if (!address || !autoplay) return address;
    return `${address}${address.includes("?") ? "&" : "?"}autoplay=1`;
}

function playerAddress(link: string) {
    let url: URL;
    try {
        url = new URL(link);
    } catch {
        return null;
    }

    const host = url.hostname.replace(/^(www|m)\./, "");
    const path = url.pathname.split("/").filter(Boolean);

    if (host === "youtu.be" || host === "youtube.com") {
        const id =
            host === "youtu.be"
                ? path[0]
                : (url.searchParams.get("v") ??
                  (["embed", "shorts", "live"].includes(path[0]) ? path[1] : null));
        return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }

    if (host === "vimeo.com") {
        // Unlisted videos carry a second segment that the player needs as `h`.
        const [id, hash] = path;
        if (!/^\d+$/.test(id ?? "")) return null;
        return `https://player.vimeo.com/video/${id}?dnt=1${hash ? `&h=${encodeURIComponent(hash)}` : ""}`;
    }

    return null;
}
