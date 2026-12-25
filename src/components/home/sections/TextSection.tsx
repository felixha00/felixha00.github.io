import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { SectionLink, TEXT_LINK } from "./SectionLink";
import type { SectionOf } from "./types";

export function TextSection({ section }: { section: SectionOf<"textSection"> }) {
    return (
        <div className="flex max-w-3xl flex-col gap-section px-gutter py-columns text-xl leading-snug text-pretty text-muted-foreground md:text-2xl [&_strong]:font-normal [&_strong]:text-foreground">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    a: ({ href = "", children }) => (
                        <SectionLink
                            href={href}
                            className={cn(TEXT_LINK, "text-foreground")}
                        >
                            {children}
                        </SectionLink>
                    ),
                }}
            >
                {section.body}
            </ReactMarkdown>
        </div>
    );
}
