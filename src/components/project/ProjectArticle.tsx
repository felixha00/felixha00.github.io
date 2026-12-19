"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ArticleSection } from "@/lib/article-sections";
import { SectionIndex } from "./SectionIndex";

export interface RenderedArticle {
    node: ReactNode;
    sections: ArticleSection[];
}

function Article({ node, sections }: RenderedArticle) {
    return (
        <>
            <SectionIndex sections={sections} />
            <div className="article prose">{node}</div>
        </>
    );
}

/** The project's text, from Sanity or a GitHub README. With both, they become tabs. */
export function ProjectArticle({
    writeup,
    readme,
}: {
    writeup: RenderedArticle | null;
    readme: RenderedArticle | null;
}) {
    if (!writeup || !readme) {
        const article = writeup ?? readme;
        return article && <Article {...article} />;
    }

    const tabs = [
        { id: "writeup", title: "Write-up", article: writeup },
        { id: "readme", title: "README.md", article: readme },
    ];
    return (
        <Tabs defaultValue="writeup" className="gap-0">
            <TabsList className="m-gutter">
                {tabs.map(({ id, title }) => (
                    <TabsTrigger key={id} value={id}>
                        {title}
                    </TabsTrigger>
                ))}
            </TabsList>
            {tabs.map(({ id, article }) => (
                <TabsContent key={id} value={id} className="text-base">
                    <Article {...article} />
                </TabsContent>
            ))}
        </Tabs>
    );
}
