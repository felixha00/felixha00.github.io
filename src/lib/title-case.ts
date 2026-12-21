const MINOR_WORDS = new Set(
    "a an the and but or nor for as at by from in into of off on onto over per to up via vs with".split(" ")
);

/**
 * "Award nominations" -> "Award Nominations". Only raises first letters of words written in lowercase, so names
 * such as "PRESCRIPTION", "iPhone" and "keybin.app" stay as they are.
 */
export function titleCase(title?: string | null) {
    if (!title) return title;
    const words = title.split(/(\s+)/);
    const last = words.findLastIndex((word) => /\p{L}/u.test(word));
    let startsPhrase = true;

    return words
        .map((word, index) => {
            const letters = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
            if (!letters) return word;
            const isMinor = MINOR_WORDS.has(letters) && !startsPhrase && index !== last;
            startsPhrase = /[.!?:]["'”’)\]]*$/.test(word);
            const isName = /\p{Lu}/u.test(letters) || /[\p{L}\p{N}][./@][\p{L}\p{N}]/u.test(letters);
            return isMinor || isName ? word : word.replace(/^[^\p{L}\p{N}]*\p{Ll}/u, (start) => start.toUpperCase());
        })
        .join("");
}
