import { useEffect, useRef, useState } from "react";

const SHOWN_MS = 2000;

/** Copies text, and says so for a moment. Without clipboard access nothing happens, and the text is still there to select. */
export function useCopied() {
    const [copied, setCopied] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            return;
        }
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), SHOWN_MS);
    };

    return { copied, copy };
}
