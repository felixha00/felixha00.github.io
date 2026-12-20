/**
 * Structured data as a JSON-LD script, as the Next.js JSON-LD guide recommends.
 * Escapes `<` because the data includes strings from Sanity, which could otherwise close the script tag.
 */
export function JsonLd({ data }: { data: object }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
    );
}
