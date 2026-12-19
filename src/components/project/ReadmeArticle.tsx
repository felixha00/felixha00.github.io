import Markdown, { defaultUrlTransform, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { createSectionList } from "@/lib/article-sections";
import type { Readme } from "@/lib/readme";

interface MarkdownNode {
    type: string;
    depth?: number;
    value?: string;
    alt?: string | null;
    children?: MarkdownNode[];
    data?: { hProperties?: Record<string, string> };
}

const nodeText = (node: MarkdownNode): string =>
    node.value ?? node.alt ?? node.children?.map(nodeText).join("") ?? "";

/**
 * Gives the top headings anchor ids and lists them. A leading h1 is the repository's name, which
 * the page title already says, so it goes.
 */
function remarkSections(add: (title: string) => string) {
    return () => (tree: MarkdownNode) => {
        const nodes = tree.children ?? [];
        if (nodes[0]?.type === "heading" && nodes[0].depth === 1) nodes.shift();
        for (const node of nodes) {
            if (node.type !== "heading" || (node.depth ?? 0) > 2) continue;
            node.data = { ...node.data, hProperties: { id: add(nodeText(node)) } };
        }
    };
}

const components: Components = {
    h1: ({ id, children }) => <h2 id={id}>{children}</h2>,
    // NOTE: a plain img, because the host and size of a README's images are unknown.
    // eslint-disable-next-line @next/next/no-img-element
    img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" />,
    table: ({ children }) => (
        <div className="overflow-x-auto">
            <table>{children}</table>
        </div>
    ),
};

/** Renders a README with its section list. */
export function renderReadme({ markdown, baseUrl }: Readme) {
    const { sections, add } = createSectionList();
    // NOTE: called as a function, not as JSX, so the plugin has filled `sections` when this returns.
    const node = Markdown({
        children: markdown,
        components,
        remarkPlugins: [remarkGfm, remarkSections(add)],
        urlTransform: (url) => {
            const safe = defaultUrlTransform(url);
            return safe && !safe.startsWith("#") && URL.canParse(safe, baseUrl)
                ? new URL(safe, baseUrl).href
                : safe;
        },
    });
    return { sections, node };
}
