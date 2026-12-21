import { normalizeHomelab, placeholderStatus, type HomelabStatus } from "@/live/homelab";
import { fetchUpstream, liveRoute } from "@/live/upstream";

const HOMELAB_STATUS_URL = process.env.HOMELAB_STATUS_URL;
const HOMELAB_STATUS_TOKEN = process.env.HOMELAB_STATUS_TOKEN;

async function readHomelab(): Promise<HomelabStatus> {
  if (!HOMELAB_STATUS_URL) return placeholderStatus;

  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "portfolio/1.0",
  };
  if (HOMELAB_STATUS_TOKEN) headers.Authorization = `Bearer ${HOMELAB_STATUS_TOKEN}`;

  return normalizeHomelab(await fetchUpstream("homelab", HOMELAB_STATUS_URL, { headers }));
}

export const GET = liveRoute(readHomelab, { cacheSeconds: 60 });
