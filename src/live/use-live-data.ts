"use client";

import { useEffect, useState } from "react";
import { createGlobalState } from "react-use";

// Longer than an API may take, which can ask two upstreams in turn. Without it a connection that hangs, such as
// when a phone changes network, would hold up every later request too.
const TIMEOUT_MS = 20_000;

export type LiveData<T> = {
    /** The last answer, or null until the first one. */
    data: T | null;
    /** The API fails and there is nothing to show. */
    unavailable: boolean;
    /** The API fails while an earlier answer is still on screen. */
    refreshFailing: boolean;
};

/**
 * Makes the hook that reads one live API, for every component that shows it.
 * The answer outlives them, so a visitor who returns sees the last data at once and not the skeleton.
 */
export function createLiveData<T>(path: `/api/${string}`, { pollEveryMs }: { pollEveryMs?: number } = {}) {
    const useLastAnswer = createGlobalState<T | null>(null);
    let pending: Promise<T> | null = null;

    // Components that ask at the same time share one request.
    const load = () =>
        (pending ??= fetch(path, { signal: AbortSignal.timeout(TIMEOUT_MS) })
            .then((response) => {
                if (!response.ok) throw new Error(`${path} answered ${response.status}`);
                return response.json() as Promise<T>;
            })
            .finally(() => {
                pending = null;
            }));

    return function useLiveData(): LiveData<T> {
        const [data, setData] = useLastAnswer();
        const [failing, setFailing] = useState(false);

        useEffect(() => {
            let cancelled = false;
            const refresh = () =>
                load().then(
                    (answer) => {
                        if (cancelled) return;
                        setData(answer);
                        setFailing(false);
                    },
                    () => {
                        if (!cancelled) setFailing(true);
                    }
                );

            refresh();
            const timer = pollEveryMs ? setInterval(refresh, pollEveryMs) : undefined;
            return () => {
                cancelled = true;
                clearInterval(timer);
            };
        }, [setData]);

        return { data, unavailable: failing && data === null, refreshFailing: failing && data !== null };
    };
}
