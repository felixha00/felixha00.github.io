export function computeOffsetMinutes(tz: string, date: Date): number {
  try {
    const utcMs = new Date(date.toLocaleString("en-US", { timeZone: "UTC" })).getTime();
    const tzMs = new Date(date.toLocaleString("en-US", { timeZone: tz })).getTime();
    return Math.round((tzMs - utcMs) / 60000);
  } catch {
    return 0;
  }
}

export function computeUtcOffset(tz: string): string {
  try {
    const diffMin = computeOffsetMinutes(tz, new Date());
    const sign = diffMin >= 0 ? "+" : "-";
    const abs = Math.abs(diffMin);
    const h = String(Math.floor(abs / 60)).padStart(2, "0");
    const m = String(abs % 60).padStart(2, "0");
    return `UTC${sign}${h}:${m}`;
  } catch {
    return "UTC";
  }
}

export function formatOffsetDelta(deltaMin: number): string {
  const sign = deltaMin >= 0 ? "+" : "-";
  const abs = Math.abs(deltaMin);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${h}H${m ? `${m}M` : ""}`;
}

export function describeOffsetDelta(deltaMin: number): string {
  const abs = Math.abs(deltaMin);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const dur = `${h}h${m ? ` ${m}m` : ""}`;
  return `Felix is ${dur} ${deltaMin >= 0 ? "ahead of" : "behind"} you`;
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

export function computeTzAbbr(tz: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "short",
    }).formatToParts(new Date());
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
    // NOTE: not `hourCycle: "h23"`, which writes midnight as 24 in this locale.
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

export function timeStrToPct(isoStr: string): number {
  const timePart = isoStr.includes("T") ? isoStr.split("T")[1]! : isoStr;
  const [hStr, mStr] = timePart.split(":");
  const h = parseInt(hStr ?? "0");
  const m = parseInt(mStr ?? "0");
  return ((h * 3600 + m * 60) / 86400) * 100;
}

export function extractHHMM(isoStr: string): string {
  return isoStr.includes("T") ? isoStr.split("T")[1]!.slice(0, 5) : isoStr.slice(0, 5);
}
