import { ContactEmail } from "@/components/common/ContactEmail";
import { cn } from "@/lib/utils";
import { LinkRow } from "./LinkRow";
import { ROW_QUIET, RowName } from "./PressableRow";
import { SHEET_ROW } from "./sheet";
import type { SectionOf } from "./types";

/** `https://www.example.com/me/` -> `example.com/me` */
const shortAddress = (url: string) => url.replace(/^(?:https?:\/\/(?:www\.)?|mailto:)/, "").replace(/\/$/, "");

/** Ways to reach Felix: the email first, then the links from Sanity. */
export function LinksSection({ section }: { section: SectionOf<"linksSection"> }) {
    return (
        <ul className="divide-y">
            <li className={cn(SHEET_ROW, "gap-y-cluster max-lg:py-gutter")}>
                <RowName>Email</RowName>
                <div className="flex items-center px-gutter lg:col-span-4">
                    <ContactEmail />
                </div>
            </li>
            {section.links?.map(({ _key, label, url }) => url && (
                <li key={_key}>
                    <LinkRow href={url} name={label}>
                        <span className={cn(ROW_QUIET, "block truncate font-mono")}>{shortAddress(url)}</span>
                    </LinkRow>
                </li>
            ))}
        </ul>
    );
}
