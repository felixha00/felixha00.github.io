"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Clock } from "@/components/Clock";
import { LiveDot } from "@/components/cards/LiveDot";
import {
  DataCard,
  DataCardFact,
  DataCardFacts,
  DataCardHeadline,
  DataCardSection,
} from "@/components/cards/DataCard";
import { place } from "@/config/place";
import {
  computeOffsetMinutes,
  computeTzAbbr,
  computeUtcOffset,
  dayFraction,
  describeOffsetDelta,
  extractHHMM,
  formatClockHHMM,
  formatOffsetDelta,
  timeStrToPct,
} from "@/lib/local-time";
import { calcSolarElevation, daysUntilPhase, getMoonPhase, nextSolstice, type MoonData } from "@/lib/sky";
import { useWeather } from "@/live/use-weather";
import type { Weather } from "@/live/weather";
import { ClockIcon } from "@phosphor-icons/react";

const { timeZone: TZ, latitude: LAT, longitude: LNG } = place;

type TimeExtra = {
  dateStr: string;
  epoch: number;
  utcOffset: string;
  tzAbbr: string;
};

type SunTimes = {
  sunrise: string;
  sunset: string;
  dayLengthStr: string;
  sunrisePct: number;
  sunsetPct: number;
};

type SolarLive = {
  elevation: number;
  nowPct: number;
};

// ── sub-components ───────────────────────────────────────────────────────────

function MoonGlyph({ fraction }: { fraction: number }) {
  const r = 8;
  const size = 20;
  const cx = size / 2;
  const cy = size / 2;
  const phaseAngle = fraction * 2 * Math.PI;
  const isWaxing = fraction <= 0.5;
  const termX = Math.cos(phaseAngle) * r;
  const termRx = Math.abs(termX);
  const isNew = fraction < 0.025 || fraction >= 0.975;
  const isFull = fraction > 0.475 && fraction < 0.525;

  if (isNew) {
    return (
      <svg viewBox={`0 0 ${size} ${size}`} className="size-4 shrink-0" aria-hidden>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeOpacity={0.4} strokeWidth={1} />
      </svg>
    );
  }
  if (isFull) {
    return (
      <svg viewBox={`0 0 ${size} ${size}`} className="size-4 shrink-0" aria-hidden>
        <circle cx={cx} cy={cy} r={r} fill="currentColor" fillOpacity={0.85} />
      </svg>
    );
  }

  let d: string;
  if (termRx < 0.5) {
    d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${isWaxing ? 1 : 0} ${cx} ${cy + r} L ${cx} ${cy - r} Z`;
  } else if (isWaxing) {
    const sweep = termX > 0 ? 0 : 1;
    d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${termRx} ${r} 0 0 ${sweep} ${cx} ${cy - r} Z`;
  } else {
    const sweep = termX > 0 ? 1 : 0;
    d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${termRx} ${r} 0 0 ${sweep} ${cx} ${cy - r} Z`;
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="size-4 shrink-0" aria-hidden>
      <circle cx={cx} cy={cy} r={r} fill="currentColor" fillOpacity={0.08} stroke="currentColor" strokeOpacity={0.22} strokeWidth={0.75} />
      <path d={d} fill="currentColor" fillOpacity={0.82} />
    </svg>
  );
}

function DaylightBar({
  sunrisePct,
  sunsetPct,
  nowPct,
  sunriseTime,
  sunsetTime,
}: {
  sunrisePct: number;
  sunsetPct: number;
  nowPct: number;
  sunriseTime: string;
  sunsetTime: string;
}) {
  const bandPct = 2.2; // ~30min sliver approximating golden/blue hour, rendered as a gradient fade

  return (
    <div className="flex flex-1 flex-col select-none">
      <div className="relative min-h-2.5 w-full flex-1 overflow-hidden rounded-xs bg-muted">
        <div
          className="absolute inset-y-0 bg-foreground/12"
          style={{ left: `${sunrisePct}%`, right: `${100 - sunsetPct}%` }}
        />
        <div
          aria-hidden
          className="absolute inset-y-0 bg-linear-to-r from-transparent to-[oklch(0.55_0.06_255)]/45"
          style={{ left: `${Math.max(0, sunrisePct - bandPct)}%`, width: `${bandPct}%` }}
        />
        <div
          aria-hidden
          className="absolute inset-y-0 bg-linear-to-r from-[oklch(0.78_0.1_75)]/45 to-transparent"
          style={{ left: `${sunrisePct}%`, width: `${bandPct}%` }}
        />
        <div
          aria-hidden
          className="absolute inset-y-0 bg-linear-to-r from-transparent to-[oklch(0.78_0.1_75)]/45"
          style={{ left: `${Math.max(0, sunsetPct - bandPct)}%`, width: `${bandPct}%` }}
        />
        <div
          aria-hidden
          className="absolute inset-y-0 bg-linear-to-r from-[oklch(0.55_0.06_255)]/45 to-transparent"
          style={{ left: `${sunsetPct}%`, width: `${bandPct}%` }}
        />
        <div
          className="absolute inset-y-0 w-0.5 bg-foreground/65 motion-safe:animate-pulse"
          style={{ left: `${Math.min(99.5, nowPct)}%` }}
        />
      </div>
      <div className="relative mt-compact h-3 shrink-0 font-mono text-3xs leading-3 text-muted-foreground tabular-nums">
        <span
          className="absolute"
          style={{ left: `${sunrisePct}%`, transform: "translateX(-50%)" }}
        >
          {sunriseTime}
        </span>
        <span
          className="absolute"
          style={{ left: `${sunsetPct}%`, transform: "translateX(-50%)" }}
        >
          {sunsetTime}
        </span>
      </div>
    </div>
  );
}

// ── main ─────────────────────────────────────────────────────────────────────

function readExtra(now: Date): TimeExtra {
  return {
    dateStr: new Intl.DateTimeFormat("en-US", {
      timeZone: TZ,
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(now),
    epoch: Math.floor(now.getTime() / 1000),
    utcOffset: computeUtcOffset(TZ),
    tzAbbr: computeTzAbbr(TZ),
  };
}

function readSolar(now: Date): SolarLive {
  return {
    elevation: calcSolarElevation(LAT, LNG, now),
    nowPct: dayFraction(TZ, now) * 100,
  };
}

function readSunTimes({ daily }: Weather): SunTimes {
  const [sunrise, sunset, daylightSec] = [daily.sunrise[0]!, daily.sunset[0]!, daily.daylight_duration[0]!];
  const minutes = Math.round(daylightSec / 60);
  return {
    sunrise: extractHHMM(sunrise),
    sunset: extractHHMM(sunset),
    dayLengthStr: `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`,
    sunrisePct: timeStrToPct(sunrise),
    sunsetPct: timeStrToPct(sunset),
  };
}

export function TimeCard() {
  const [extra, setExtra] = useState<TimeExtra>(() => readExtra(new Date()));
  const { data: weather, unavailable: sunError } = useWeather();
  const sunTimes = weather && readSunTimes(weather);
  const [solarLive, setSolarLive] = useState<SolarLive>(() => readSolar(new Date()));
  const [moon, setMoon] = useState<MoonData>(() => getMoonPhase(new Date()));
  const [epochCopied, setEpochCopied] = useState(false);
  const [visitorTz, setVisitorTz] = useState<string | null>(null);

  // Detect the visitor's timezone once on mount (client-only, avoids hydration mismatch)
  useLayoutEffect(() => {
    const detectVisitorTz = () => {
      try {
        setVisitorTz(Intl.DateTimeFormat().resolvedOptions().timeZone || null);
      } catch {
        setVisitorTz(null);
      }
    };
    detectVisitorTz();
  }, []);

  function handleCopyEpoch() {
    navigator.clipboard.writeText(String(extra.epoch)).then(() => {
      setEpochCopied(true);
      setTimeout(() => setEpochCopied(false), 1200);
    }).catch(() => { });
  }

  // Per-second ticker: epoch counter and solar "now" position
  useEffect(() => {
    const fastTick = () => {
      const now = new Date();
      setExtra((prev) => ({ ...prev, epoch: Math.floor(now.getTime() / 1000) }));
      setSolarLive(readSolar(now));
    };
    fastTick();
    const id = setInterval(fastTick, 1000);
    return () => clearInterval(id);
  }, []);

  // Per-minute ticker: date metadata and moon phase (effectively static within a day)
  useEffect(() => {
    const slowTick = () => {
      const now = new Date();
      setExtra(readExtra(now));
      setMoon(getMoonPhase(now));
    };
    const id = setInterval(slowTick, 60000);
    return () => clearInterval(id);
  }, []);

  const now = new Date(extra.epoch * 1000);
  const visitorDeltaMin = visitorTz ? computeOffsetMinutes(TZ, now) - computeOffsetMinutes(visitorTz, now) : 0;
  const showVisitorTime = visitorTz !== null && visitorDeltaMin !== 0;

  const solstice = nextSolstice(now, LAT >= 0);
  const daysUntilSolstice = Math.max(0, Math.ceil((solstice.date.getTime() - now.getTime()) / 86400000));
  const solsticeDateStr = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    month: "short",
    day: "numeric",
  }).format(solstice.date);

  return (
    <DataCard title="Local Time" icon={ClockIcon} action={<LiveDot />}>
      <DataCardHeadline
        aside={
          <>
            <span>{extra.tzAbbr}</span>
            <span>{extra.utcOffset}</span>
          </>
        }
      >
        <div className="text-4xl @min-[17rem]/card-content:text-5xl">
          <Clock />
        </div>
      </DataCardHeadline>

      <DataCardSection priority={2} divided className="flex max-h-28 min-h-10 flex-1 flex-col">
        {sunTimes ? (
          <DaylightBar
            sunrisePct={sunTimes.sunrisePct}
            sunsetPct={sunTimes.sunsetPct}
            nowPct={solarLive.nowPct}
            sunriseTime={sunTimes.sunrise}
            sunsetTime={sunTimes.sunset}
          />
        ) : sunError ? (
          <p className="font-mono text-xs text-muted-foreground">Sunrise and sunset unavailable</p>
        ) : (
          <Skeleton className="w-full flex-1" />
        )}
      </DataCardSection>

      <DataCardSection priority={1} divided>
        <TooltipProvider>
          <DataCardFacts>
            <DataCardFact label="Date" priority={1}>
              {extra.dateStr}
            </DataCardFact>
            {showVisitorTime ? (
              <DataCardFact label="Your time" priority={1}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-default">
                      {formatClockHHMM(visitorTz!, now)}{" "}
                      <span className="text-muted-foreground">{formatOffsetDelta(visitorDeltaMin)}</span>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="font-mono text-2xs">
                    {describeOffsetDelta(visitorDeltaMin)}
                  </TooltipContent>
                </Tooltip>
              </DataCardFact>
            ) : null}
            {sunTimes ? (
              <>
                <DataCardFact label="Daylight" priority={3}>
                  {sunTimes.dayLengthStr}
                </DataCardFact>
                <DataCardFact label="Sun elevation" priority={6}>
                  {solarLive.elevation > 0 ? "+" : ""}
                  {solarLive.elevation}°
                </DataCardFact>
              </>
            ) : null}
            <DataCardFact label="Moon" priority={4}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="flex cursor-default items-center gap-inline">
                    <MoonGlyph fraction={moon.fraction} />
                    <span className="truncate">{moon.phaseName}</span>
                    <span className="text-muted-foreground">{moon.illumination}%</span>
                  </span>
                </TooltipTrigger>
                <TooltipContent className="font-mono text-2xs">
                  {daysUntilPhase(moon.fraction, 0.5) === 0
                    ? "Full moon tonight"
                    : `Full moon in ${daysUntilPhase(moon.fraction, 0.5)}d`}
                  {" · "}
                  {daysUntilPhase(moon.fraction, 0) === 0
                    ? "new moon tonight"
                    : `new moon in ${daysUntilPhase(moon.fraction, 0)}d`}
                </TooltipContent>
              </Tooltip>
            </DataCardFact>
            <DataCardFact label="Solstice" priority={5}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="cursor-default">
                    {daysUntilSolstice === 0 ? "Today" : `in ${daysUntilSolstice}d`}
                  </span>
                </TooltipTrigger>
                <TooltipContent className="font-mono text-2xs">
                  {solstice.name} · {solsticeDateStr}
                </TooltipContent>
              </Tooltip>
            </DataCardFact>
            <DataCardFact label="Epoch" priority={7}>
              <button
                type="button"
                onClick={handleCopyEpoch}
                aria-label="Copy epoch timestamp"
                className="cursor-pointer underline decoration-muted-foreground/40 decoration-dotted underline-offset-2 transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
              >
                {epochCopied ? "Copied" : extra.epoch}
              </button>
            </DataCardFact>
          </DataCardFacts>
        </TooltipProvider>
      </DataCardSection>
    </DataCard>
  );
}
