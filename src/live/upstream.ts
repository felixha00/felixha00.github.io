import { connection, NextResponse } from "next/server";

const TIMEOUT_MS = 8000;

/** Why a live API has no answer. The message is public. */
export class LiveError extends Error {
    /** What the upstream answered with, when it did answer. */
    readonly upstreamStatus?: number;

    constructor(message: string, readonly status = 502, options?: ErrorOptions & { upstreamStatus?: number }) {
        super(message, options);
        this.upstreamStatus = options?.upstreamStatus;
    }
}

/** Throws when the service is slow, unreachable or answers with an error. */
async function requestUpstream(name: string, url: string | URL, init?: RequestInit): Promise<Response> {
    let response: Response;
    try {
        response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store", ...init });
    } catch (error) {
        throw new LiveError(`${name} is unreachable`, 502, { cause: error });
    }
    if (!response.ok) {
        throw new LiveError(`${name} answered ${response.status}`, 502, { upstreamStatus: response.status });
    }
    return response;
}

/** Fetches JSON from a service outside this site. Throws a `LiveError` when that fails. */
export async function fetchUpstream<T>(name: string, url: string | URL, init?: RequestInit): Promise<T> {
    const response = await requestUpstream(name, url, init);
    try {
        return (await response.json()) as T;
    } catch (error) {
        throw new LiveError(`${name} sent no valid JSON`, 502, { cause: error });
    }
}

/** Fetches a file from a service outside this site. Throws a `LiveError` when that fails. */
export async function fetchUpstreamBlob(name: string, url: string | URL, init?: RequestInit): Promise<Blob> {
    const response = await requestUpstream(name, url, init);
    try {
        return await response.blob();
    } catch (error) {
        throw new LiveError(`${name} broke off its answer`, 502, { cause: error });
    }
}

/** An answer the page can do without: null, and logged, when the upstream fails. */
export async function orNull<T>(answer: Promise<T>): Promise<T | null> {
    try {
        return await answer;
    } catch (error) {
        if (!(error instanceof LiveError)) throw error;
        console.error(error);
        return null;
    }
}

/**
 * The GET handler of a live API. It answers with the status of a `LiveError`, 502 when an upstream fails.
 * NOTE: `connection()` keeps the route out of the build. A prerendered route would call its upstream there, so
 * an outage would fail the deploy, or turn the route's caching off until the next one. The CDN caches the
 * answers instead, and only the CDN: a second cache behind it would hand it answers that are already old.
 * For another `cacheSeconds` the CDN may answer with the old data while it fetches the new. No longer, because the
 * cards call it live, and most of them ask only once per visit.
 */
export function liveRoute<T>(read: () => Promise<T>, { cacheSeconds }: { cacheSeconds: number }) {
    return async function GET() {
        await connection();
        try {
            const data = await read();
            return NextResponse.json(data, {
                headers: {
                    "Cache-Control": `public, max-age=0, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds}`,
                },
            });
        } catch (error) {
            if (!(error instanceof LiveError)) throw error;
            console.error(error);
            return NextResponse.json(
                { error: error.message },
                { status: error.status, headers: { "Cache-Control": "no-store" } }
            );
        }
    };
}
