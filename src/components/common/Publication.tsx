import { Fragment } from "react";
import { SiteIcon } from "./SiteIcon";

/**
 * Who published a "Seen in" entry, after the icon of the site it links to. A name written as one word, like
 * "TheGentlemanWake", can wrap between its words.
 */
export function Publication({ name, url }: { name?: string | null; url?: string | null }) {
    return (
        <span className="flex items-center gap-cluster">
            <SiteIcon url={url} />
            <span className="min-w-0">
                {name?.split(/(?<=\p{Ll})(?=\p{Lu})/u).map((word, index) => (
                    <Fragment key={index}>
                        {index > 0 && <wbr />}
                        {word}
                    </Fragment>
                ))}
            </span>
        </span>
    );
}
