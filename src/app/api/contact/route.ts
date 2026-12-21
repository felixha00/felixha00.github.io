import type { Contact } from "@/live/contact";
import { liveRoute } from "@/live/upstream";

// NOTE: only here and only in parts, because this repo is public and address scrapers read it too.
const contact: Contact = { user: "hello", domain: "felixha.com" };

export const GET = liveRoute(async () => contact, { cacheSeconds: 24 * 60 * 60 });
