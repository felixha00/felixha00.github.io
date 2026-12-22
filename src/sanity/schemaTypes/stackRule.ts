import { findStackName } from "../../config/stack";

/** Points out names that are spelled differently from the list in `src/config/stack.ts`, or missing from it. */
export function stackRule(stack: string[] | undefined) {
    const problems = (stack ?? []).flatMap((name) => {
        const listed = findStackName(name);
        if (listed === name) return [];
        return listed
            ? `Write "${name}" as "${listed}".`
            : `"${name}" is new: check its spelling, then add it to src/config/stack.ts.`;
    });
    return problems.length === 0 || problems.join(" ");
}
