import { connection, NextResponse } from "next/server";

const TIMEOUT_MS = 8000;
// How long a stale answer may be served while a new one is fetched.
const STALE_SECONDS = 24 * 60 * 60;

class UpstreamError extends Error {}

/** Fetches JSON from a service outside this site. Throws when it is slow, unreachable or answers with an error. */
export async function fetchUpstream<T>(name: string, url: string | URL, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store", ...init });
    } catch (error) {
        throw new UpstreamError(`${name} is unreachable`, { cause: error });
    }
    if (!response.ok) throw new UpstreamError(`${name} answered ${response.status}`);
    try {
        return (await response.json()) as T;
    } catch (error) {
        throw new UpstreamError(`${name} sent no valid JSON`, { cause: error });
    }
}

/**
 * The GET handler of a live API. It answers 502 when an upstream fails.
 * NOTE: `connection()` keeps the route out of the build. A prerendered route would call its upstream there, so
 * an outage would fail the deploy, or turn the route's caching off until the next one. The CDN caches the
 * answers instead, and only the CDN: a second cache behind it would hand it answers that are already old.
 */
export function liveRoute<T>(read: () => Promise<T | NextResponse>, { cacheSeconds }: { cacheSeconds: number }) {
    return async function GET() {
        await connection();
        try {
            const data = await read();
            if (data instanceof NextResponse) return data;
            return NextResponse.json(data, {
                headers: {
                    "Cache-Control":
                        cacheSeconds > 0
                            ? `public, max-age=0, s-maxage=${cacheSeconds}, stale-while-revalidate=${STALE_SECONDS}`
                            : "no-store",
                },
            });
        } catch (error) {
            if (!(error instanceof UpstreamError)) throw error;
            console.error(error);
            return NextResponse.json(
                { error: error.message },
                { status: 502, headers: { "Cache-Control": "no-store" } }
            );
        }
    };
}
