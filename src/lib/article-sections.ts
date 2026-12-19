/** A heading that the section index can link to. */
export interface ArticleSection {
    id: string;
    title: string;
}

/** Makes readable, unique anchor ids for the headings of one article. */
export function createSectionList() {
    const sections: ArticleSection[] = [];
    const used = new Set<string>();

    const add = (title: string) => {
        const base =
            title
                .toLowerCase()
                .replace(/[^\p{L}\p{N}]+/gu, "-")
                .replace(/^-+|-+$/g, "") || "section";
        let id = base;
        for (let count = 2; used.has(id); count++) id = `${base}-${count}`;
        used.add(id);
        sections.push({ id, title: title.trim().replace(/:$/, "") });
        return id;
    };

    return { sections, add };
}
