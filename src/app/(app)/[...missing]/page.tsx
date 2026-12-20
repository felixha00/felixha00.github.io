import { notFound } from "next/navigation";

/**
 * Catches addresses that no other route matches. Without it they get Next's plain 404 page, because
 * the site's own `not-found.tsx` sits in this route group, whose layout and styles it needs.
 */
export default function MissingPage() {
  notFound();
}
