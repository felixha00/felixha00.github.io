export function computeOffsetMinutes(tz: string, date: Date): number {
  try {
    const utcMs = new Date(date.toLocaleString("en-US", { timeZone: "UTC" })).getTime();
    const tzMs = new Date(date.toLocaleString("en-US", { timeZone: tz })).getTime();
    return Math.round((tzMs - utcMs) / 60000);
  } catch {
    return 0;
  }
}

/** Hours and minutes of a duration, without its sign. */
function splitMinutes(minutes: number) {
  const total = Math.abs(minutes);
  return { h: Math.floor(total / 60), m: total % 60 };
}

const pad = (value: number) => String(value).padStart(2, "0");

export function computeUtcOffset(tz: string, date: Date): string {
  const offset = computeOffsetMinutes(tz, date);
  const { h, m } = splitMinutes(offset);
  return `UTC${offset >= 0 ? "+" : "-"}${pad(h)}:${pad(m)}`;
}

export function formatOffsetDelta(deltaMin: number): string {
  const { h, m } = splitMinutes(deltaMin);
  return `${deltaMin >= 0 ? "+" : "-"}${h}H${m ? `${m}M` : ""}`;
}

export function describeOffsetDelta(deltaMin: number): string {
  const { h, m } = splitMinutes(deltaMin);
  return `Felix is ${h}h${m ? ` ${m}m` : ""} ${deltaMin >= 0 ? "ahead of" : "behind"} you`;
}

/** Such as "8h 05m". */
export function formatDuration(seconds: number): string {
  const { h, m } = splitMinutes(Math.round(seconds / 60));
  return `${h}h ${pad(m)}m`;
}

export function formatClockHHMM(tz: string, date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date);
  } catch {
    return "--:--";
  }
}

export function computeTzAbbr(tz: string, date: Date): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "short",
    }).formatToParts(date);
    return parts.find((p) => p.type === "timeZoneName")?.value ?? tz;
  } catch {
    return tz;
  }
}

/** The wall clock in a time zone. */
export function clockIn(tz: string, date: Date): { h: number; m: number; s: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    // NOTE: `hour12: false` won't do, because it writes midnight as 24 in some browsers.
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { h: read("hour"), m: read("minute"), s: read("second") };
}

/** How much of the day has passed in a time zone, from 0 to 1. */
export function dayFraction(tz: string, date: Date): number {
  const { h, m, s } = clockIn(tz, date);
  return (h * 3600 + m * 60 + s) / 86400;
}

/** The time of a `YYYY-MM-DDTHH:MM` date, as it is written. */
export const extractHHMM = (iso: string) => iso.slice(11, 16);

/** The same time as a share of the day, in percent. */
export function timeStrToPct(iso: string): number {
  const [h = 0, m = 0] = extractHHMM(iso).split(":").map(Number);
  return ((h * 60 + m) / 1440) * 100;
}

/** Null when the browser won't say. */
export function visitorTimeZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}
