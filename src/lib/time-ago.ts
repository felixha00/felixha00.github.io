/** "just now", "5m ago", "2h ago" or "3d ago"; "n/a" without a valid time. */
export function timeAgo(ms: number | null): string {
  if (ms == null || !Number.isFinite(ms)) return "n/a";
  const m = Math.floor((Date.now() - ms) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
