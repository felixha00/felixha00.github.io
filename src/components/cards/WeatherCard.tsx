"use client";

import { useEffect, useState } from "react";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LiveDot } from "@/components/cards/LiveDot";
import { CardWatermark } from "@/components/cards/CardWatermark";
import {
  Area,
  AreaChart,
  ReferenceDot,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  CloudIcon,
  CloudRainIcon,
  CloudFogIcon,
  CloudLightningIcon,
  CloudSnowIcon,
  CloudSunIcon,
  SunIcon,
  ThermometerIcon,
  WindIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";

const TZ = process.env.NEXT_PUBLIC_MY_TIMEZONE || "America/Toronto";

type WeatherData = {
  current: {
    temperature_2m: number;
    weather_code: number;
    apparent_temperature: number;
    wind_speed_10m: number;
  };
  hourly: {
    temperature_2m: number[];
  };
  city: string;
  timezone: string;
};

const tempChartConfig = {
  temp: {
    label: "°C",
    color: "var(--foreground)",
  },
} satisfies ChartConfig;

function getWeatherInfo(code: number): { label: string; Icon: PhosphorIcon } {
  if (code === 0) return { label: "Clear", Icon: SunIcon };
  if (code <= 2) return { label: "Partly cloudy", Icon: CloudSunIcon };
  if (code === 3) return { label: "Overcast", Icon: CloudIcon };
  if (code <= 48) return { label: "Fog", Icon: CloudFogIcon };
  if (code <= 55) return { label: "Drizzle", Icon: CloudRainIcon };
  if (code <= 65) return { label: "Rain", Icon: CloudRainIcon };
  if (code <= 75) return { label: "Snow", Icon: CloudSnowIcon };
  if (code <= 82) return { label: "Showers", Icon: CloudRainIcon };
  return { label: "Thunderstorm", Icon: CloudLightningIcon };
}

function formatHourLabel(h: number): string {
  const n = Number(h);
  if (n === 0) return "12AM";
  if (n === 12) return "12PM";
  return `${n < 12 ? n : n - 12}${n < 12 ? "AM" : "PM"}`;
}

function TempGraph({
  temps,
  currentHour,
}: {
  temps: number[];
  currentHour: number;
}) {
  if (temps.length < 2) return null;

  const clampedH = Math.min(Math.max(currentHour, 0), 23);
  const floorH = Math.floor(clampedH);
  const frac = clampedH - floorH;
  const tempNow =
    temps[floorH] +
    (temps[Math.min(floorH + 1, temps.length - 1)] - temps[floorH]) * frac;

  const chartData = temps.slice(0, 24).map((temp, i) => ({ hour: i, temp }));

  return (
    <ChartContainer config={tempChartConfig} className="min-h-25 w-full flex-1">
      <AreaChart data={chartData} margin={{ top: 6, right: 2, bottom: 0, left: 2 }}>
        <defs>
          <linearGradient id="tempAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-temp)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--color-temp)" stopOpacity={0.01} />
          </linearGradient>
        </defs>

        <XAxis
          dataKey="hour"
          type="number"
          domain={[0, 23]}
          ticks={[0, 6, 12, 18]}
          tickFormatter={formatHourLabel}
          tickLine={false}
          axisLine={false}
          tickMargin={2}
          height={22}
        />
        <YAxis hide domain={["auto", "auto"]} />

        <ReferenceLine
          x={clampedH}
          stroke="currentColor"
          strokeOpacity={0.2}
          strokeDasharray="3 3"
          strokeWidth={1}
        />
        <ReferenceDot
          x={clampedH}
          y={tempNow}
          r={3}
          fill="var(--color-temp)"
          fillOpacity={0.9}
          stroke="none"
        />

        <ChartTooltip
          cursor={false}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const point = payload[0]?.payload as { hour: number; temp: number } | undefined;
            if (!point) return null;
            return (
              <div className="grid min-w-28 items-start gap-compact rounded-lg border border-border/50 bg-background px-control py-inline text-xs shadow-xl">
                <span className="font-mono text-muted-foreground">{formatHourLabel(point.hour)}</span>
                <div className="flex items-center gap-inline">
                  <div className="size-2 shrink-0 rounded-full bg-foreground" />
                  <span className="font-mono">{Math.round(point.temp)}°C</span>
                </div>
              </div>
            );
          }}
        />

        <Area
          type="natural"
          dataKey="temp"
          stroke="var(--color-temp)"
          strokeWidth={1.5}
          fill="url(#tempAreaFill)"
          strokeOpacity={0.7}
          dot={false}
          isAnimationActive={false}
          activeDot={{ r: 3, fill: "var(--color-temp)", strokeWidth: 0 }}
        />
      </AreaChart>
    </ChartContainer>
  );
}

export function WeatherCard() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState(false);
  const [currentHour, setCurrentHour] = useState(0);

  useEffect(() => {
    const updateHour = () => {
      try {
        const parts = new Intl.DateTimeFormat("en-US", {
          timeZone: TZ,
          hour: "numeric",
          minute: "numeric",
          hour12: false,
        }).formatToParts(new Date());
        const h = parseInt(parts.find((p) => p.type === "hour")?.value ?? "0", 10);
        const m = parseInt(parts.find((p) => p.type === "minute")?.value ?? "0", 10);
        setCurrentHour(h === 24 ? 0 : h + m / 60);
      } catch {
        setCurrentHour(new Date().getHours());
      }
    };
    updateHour();
    const id = setInterval(updateHour, 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    fetch("/api/weather")
      .then((r) => {
        if (!r.ok) throw new Error("fetch failed");
        return r.json();
      })
      .then((data: WeatherData) => setWeather(data))
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-cluster">
          <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
            Weather
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1">
          <p className="font-mono text-xs text-muted-foreground">
            FETCH_ERROR — weather data unavailable
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!weather) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-cluster">
          <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
            Weather
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-section flex-1">
          <div className="flex items-center gap-stack">
            <Skeleton className="size-9 rounded-full" />
            <div className="flex flex-col gap-inline">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <Separator />
          <Skeleton className="h-14 w-full" />
        </CardContent>
      </Card>
    );
  }

  const { label, Icon } = getWeatherInfo(weather.current.weather_code);
  const temps = weather.hourly.temperature_2m.slice(0, 24);
  const lo = Math.round(Math.min(...temps));
  const hi = Math.round(Math.max(...temps));
  const tz = weather.timezone || TZ;
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date()).toUpperCase();

  return (
    <Card className="h-full flex flex-col relative isolate">
      <CardWatermark icon={Icon} />
      <CardHeader className="pb-cluster">
        <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
          Weather · {weather.city}
        </CardTitle>
        <CardAction>
          <LiveDot />
        </CardAction>
      </CardHeader>
      <CardContent className="no-scrollbar flex min-h-0 flex-1 flex-col gap-stack overflow-x-hidden overflow-y-auto">
        <TooltipProvider>
          <div className="flex items-center gap-stack">
            <Icon className="size-8 shrink-0 text-muted-foreground" />
            <div>
              <div className="font-pixel text-4xl tabular-nums leading-none">
                {Math.round(weather.current.temperature_2m)}°C
              </div>
              <div className="mt-nudge text-xs text-muted-foreground">{label}</div>
            </div>
            <div className="ml-auto flex flex-col items-end gap-compact font-mono text-xs text-muted-foreground">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex cursor-default items-center gap-compact">
                    <ThermometerIcon className="size-3" />
                    <span>Feels {Math.round(weather.current.apparent_temperature)}°</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Apparent temperature</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex cursor-default items-center gap-compact">
                    <WindIcon className="size-3" />
                    <span>{Math.round(weather.current.wind_speed_10m)} km/h</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Wind speed at 10m</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </TooltipProvider>

        <Separator />

        <div className="flex items-baseline justify-between font-mono text-xs text-muted-foreground">
          <span>{todayLabel}</span>
          <span className="tabular-nums">{lo}° — {hi}°</span>
        </div>

        <TempGraph temps={temps} currentHour={currentHour} />
      </CardContent>
    </Card>
  );
}
