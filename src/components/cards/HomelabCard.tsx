"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DataCard,
  DataCardColumns,
  DataCardError,
  DataCardFact,
  DataCardFacts,
  DataCardHeadline,
  DataCardLabel,
  DataCardSection,
} from "@/components/cards/DataCard";
import { LiveDot } from "@/components/cards/LiveDot";
import { Status, type StatusTone } from "@/components/cards/Status";
import { timeAgo } from "@/lib/time-ago";
import { cn } from "@/lib/utils";
import { HardDrivesIcon } from "@phosphor-icons/react";

const POLL_INTERVAL_MS = 15000;
const HIGH_LOAD_THRESHOLD = 88;
// The server takes its own readings, so they can be old even when the poll succeeds.
const STALE_AFTER_MS = 2 * 60 * 1000;
// Rows of each list to show by default; the rest only fill spare room.
const DEFAULT_ROWS = 2;

type HomelabStatus = {
  source?: "live" | "placeholder";
  updatedAt: string | null;
  system: {
    name: string;
    status: "online" | "degraded" | "offline" | "pending" | string;
    uptime?: string | null;
    nodes?: number | null;
  };
  endpoint?: {
    mode?: string | null;
    package?: string | null;
  };
  metrics: {
    cpuPct?: number | null;
    memoryPct?: number | null;
    diskPct?: number | null;
    gpuPct?: number | null;
  };
  storagePools: {
    name: string;
    usedPct?: number | null;
    status?: string | null;
    used?: string | null;
    total?: string | null;
  }[];
  vms: {
    running?: number | null;
    total?: number | null;
    items?: {
      name: string;
      status: string;
      type?: string | null;
      node?: string | null;
    }[];
  };
};

type MetricKey = keyof HomelabStatus["metrics"];

const metricRows: { key: MetricKey; label: string }[] = [
  { key: "cpuPct", label: "CPU" },
  { key: "memoryPct", label: "RAM" },
  { key: "diskPct", label: "DISK" },
  { key: "gpuPct", label: "GPU" },
];

function pct(value: number | null | undefined): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.max(0, Math.min(100, Math.round(value)));
}

const CAPACITY_UNITS: Record<string, number> = {
  "": 1,
  K: 1024,
  M: 1024 ** 2,
  G: 1024 ** 3,
  T: 1024 ** 4,
  P: 1024 ** 5,
};

// Pools are shown biggest-first so a card's largest, most-significant volume
// (e.g. a NAS mount) is never the one dropped for space just because a small
// default local pool happened to sort earlier upstream.
function capacityToBytes(text: string | null | undefined): number {
  const match = text?.trim().match(/^([\d.]+)\s*([KMGTP]?)i?B?$/i);
  if (!match) return 0;
  const value = parseFloat(match[1]!);
  if (!Number.isFinite(value)) return 0;
  return value * (CAPACITY_UNITS[match[2]!.toUpperCase()] ?? 1);
}

function isStale(updatedAtMs: number | null): boolean {
  return updatedAtMs != null && Date.now() - updatedAtMs > STALE_AFTER_MS;
}

function statusTone(status: string): StatusTone {
  const normalized = status.toLowerCase();
  if (["online", "running", "ok"].includes(normalized)) return "ok";
  if (["degraded", "pending", "sync"].includes(normalized)) return "warn";
  return "off";
}

function GaugeRow({
  label,
  value,
}: {
  label: string;
  value: number | null | undefined;
}) {
  const normalized = pct(value);
  const isHigh = normalized != null && normalized >= HIGH_LOAD_THRESHOLD;

  return (
    <div className="grid gap-compact">
      <div className="flex items-baseline justify-between gap-cluster font-mono text-xs">
        <span className="text-muted-foreground uppercase">{label}</span>
        <span className="tabular-nums">
          {normalized == null ? "n/a" : `${normalized}%`}
          {isHigh ? <span className="text-muted-foreground"> · high</span> : null}
        </span>
      </div>
      <div
        className="h-1 overflow-hidden rounded-2xs bg-muted"
        role="progressbar"
        aria-label={`${label} utilization`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={normalized ?? undefined}
      >
        <div
          className={cn(
            "h-full rounded-2xs transition-[width] duration-500 ease-out motion-reduce:transition-none",
            isHigh ? "bg-[oklch(0.62_0.22_27)]" : "bg-foreground/70"
          )}
          style={{ width: `${normalized ?? 0}%` }}
        />
      </div>
    </div>
  );
}

function StoragePoolValue({ pool }: { pool: HomelabStatus["storagePools"][number] }) {
  const used = pct(pool.usedPct);
  const capacity = [pool.used, pool.total].filter(Boolean).join(" / ");
  const status = pool.status?.toLowerCase();

  return (
    <>
      {/* A row has no room for both, and a problem matters more than the size. */}
      <span className="text-muted-foreground">
        {status && status !== "ok" ? <Status tone={statusTone(status)}>{status}</Status> : capacity}
      </span>
      {/* As wide as "100%", so the capacities line up between rows. */}
      <span className="inline-block min-w-[4ch] pl-cluster box-content">
        {used == null ? "n/a" : `${used}%`}
      </span>
    </>
  );
}

function VmRail({ running, total }: HomelabStatus["vms"]) {
  const safeTotal = Math.max(0, Math.round(total ?? 0));
  const safeRunning = Math.max(0, Math.min(safeTotal, Math.round(running ?? 0)));
  const visibleTotal = Math.max(1, Math.min(safeTotal || 10, 16));
  const activeVisible = Math.round((safeRunning / Math.max(safeTotal, 1)) * visibleTotal);

  return (
    <div className="flex items-center gap-compact" aria-hidden>
      {Array.from({ length: visibleTotal }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-2.5 w-1 rounded-2xs bg-foreground transition-opacity duration-300",
            i < activeVisible ? "opacity-70" : "opacity-14"
          )}
        />
      ))}
      {safeTotal > visibleTotal && (
        <span className="pl-compact font-mono text-3xs text-muted-foreground">
          +{safeTotal - visibleTotal}
        </span>
      )}
    </div>
  );
}

function HomelabSkeleton() {
  return (
    <DataCard title="Homelab">
      <DataCardHeadline detail={<Skeleton className="h-3 w-16" />}>
        <Skeleton className="h-6 w-20" />
      </DataCardHeadline>
      <DataCardSection priority={1} divided className="grid grid-cols-2 gap-x-section gap-y-cluster">
        {metricRows.map(({ key }) => (
          <Skeleton key={key} className="h-6 w-full" />
        ))}
      </DataCardSection>
      <DataCardColumns>
        <DataCardSection priority={2} divided>
          <Skeleton className="h-14 w-full" />
        </DataCardSection>
        <DataCardSection priority={3} divided>
          <Skeleton className="h-4 w-full" />
        </DataCardSection>
      </DataCardColumns>
    </DataCard>
  );
}

type HomelabStatusState = {
  data: HomelabStatus | null;
  error: boolean;
  pollFailing: boolean;
};

const HomelabStatusContext = createContext<HomelabStatusState | null>(null);

function usePolledHomelabStatus(): HomelabStatusState {
  const [data, setData] = useState<HomelabStatus | null>(null);
  const [error, setError] = useState(false);
  const [pollFailing, setPollFailing] = useState(false);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    function poll() {
      fetch("/api/homelab")
        .then((r) => {
          if (!r.ok) throw new Error("fetch failed");
          return r.json();
        })
        .then((nextData: HomelabStatus) => {
          if (cancelled) return;
          hasLoadedRef.current = true;
          setData(nextData);
          setError(false);
          setPollFailing(false);
        })
        .catch(() => {
          if (cancelled) return;
          // A transient poll failure shouldn't nuke telemetry that's already on screen —
          // only the very first load can fall through to the hard error state.
          if (!hasLoadedRef.current) {
            setError(true);
          } else {
            setPollFailing(true);
          }
        });
    }

    poll();
    const id = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return { data, error, pollFailing };
}

// Owns the poll loop above LiveCardPanel's layout switch, so the 15s fetch
// cadence survives the card moving between the desktop grid and the carousel
// instead of restarting on every crossing.
export function HomelabStatusProvider({ children }: { children: React.ReactNode }) {
  const status = usePolledHomelabStatus();
  return (
    <HomelabStatusContext.Provider value={status}>
      {children}
    </HomelabStatusContext.Provider>
  );
}

function useHomelabStatus(): HomelabStatusState {
  const ctx = useContext(HomelabStatusContext);
  if (!ctx) throw new Error("HomelabCard must be rendered within HomelabStatusProvider");
  return ctx;
}

export function HomelabCard() {
  const { data, error, pollFailing } = useHomelabStatus();
  const pools = data?.storagePools ?? [];

  if (error) {
    return (
      <DataCard title="Homelab">
        <DataCardError>FETCH_ERROR: homelab unavailable</DataCardError>
      </DataCard>
    );
  }

  if (!data) return <HomelabSkeleton />;

  const status = data.system.status || "unknown";
  const vmTotal = data.vms.total ?? 0;
  const vmRunning = data.vms.running ?? 0;
  const isPlaceholder = data.source === "placeholder";

  const updatedAtMs = data.updatedAt ? Date.parse(data.updatedAt) : null;

  const sortedPools = [...pools].sort(
    (a, b) => capacityToBytes(b.total) - capacityToBytes(a.total)
  );
  // VMs that aren't running come first, so a short list never hides a problem.
  const vmItems = [...(data.vms.items ?? [])].sort(
    (a, b) => Number(statusTone(a.status) === "ok") - Number(statusTone(b.status) === "ok")
  );

  return (
    <DataCard
      title="Homelab"
      icon={HardDrivesIcon}
      action={
        isPlaceholder ? (
          <Badge variant="outline" className="font-mono text-3xs uppercase">
            schema
          </Badge>
        ) : pollFailing ? (
          <span className="font-mono text-3xs uppercase text-muted-foreground">
            <Status tone="warn">retrying</Status>
          </span>
        ) : (
          <LiveDot />
        )
      }
    >
      <DataCardHeadline
        detail={
          <Status tone={statusTone(status)} pulse={status.toLowerCase() === "online"}>
            <span className="capitalize">{status}</span>
            {isStale(updatedAtMs) ? ` · synced ${timeAgo(updatedAtMs)}` : null}
          </Status>
        }
        aside={
          <>
            {data.system.uptime ? <span>Up {data.system.uptime}</span> : null}
            {data.system.nodes ? (
              <span>
                {data.system.nodes} node{data.system.nodes === 1 ? "" : "s"}
              </span>
            ) : null}
          </>
        }
      >
        <div className="truncate font-display text-2xl leading-none">{data.system.name}</div>
      </DataCardHeadline>

      <DataCardSection priority={1} divided className="grid grid-cols-2 gap-x-section gap-y-cluster">
        {metricRows.map(({ key, label }) => (
          <GaugeRow key={key} label={label} value={data.metrics[key]} />
        ))}
      </DataCardSection>

      <DataCardColumns>
        <DataCardSection priority={2} divided className="flex min-w-0 flex-col gap-inline">
          <DataCardLabel>Storage</DataCardLabel>
          {sortedPools.length === 0 ? (
            <p className="font-mono text-xs text-muted-foreground">pool data n/a</p>
          ) : (
            <DataCardFacts>
              {sortedPools.map((pool, i) => (
                <DataCardFact
                  key={pool.name}
                  label={pool.name}
                  priority={i === 0 ? 2 : 4}
                  extra={i >= DEFAULT_ROWS}
                >
                  <StoragePoolValue pool={pool} />
                </DataCardFact>
              ))}
            </DataCardFacts>
          )}
        </DataCardSection>

        <DataCardSection priority={3} divided className="flex min-w-0 flex-col gap-inline">
          <DataCardLabel
            summary={
              <span className="flex items-center gap-cluster tabular-nums">
                <VmRail running={vmRunning} total={vmTotal} />
                <span className="text-foreground">
                  {vmRunning}/{vmTotal} up
                </span>
              </span>
            }
          >
            VMs
          </DataCardLabel>
          {vmItems.length > 0 ? (
            <DataCardFacts>
              {vmItems.map((vm, i) => {
                const tone = statusTone(vm.status);
                return (
                  <DataCardFact
                    key={`${vm.name}-${vm.node ?? "node"}`}
                    label={vm.name}
                    priority={5}
                    extra={i >= DEFAULT_ROWS}
                  >
                    {tone === "ok" ? (
                      (vm.type ?? vm.status)
                    ) : (
                      <Status tone={tone}>{vm.status}</Status>
                    )}
                  </DataCardFact>
                );
              })}
            </DataCardFacts>
          ) : null}
        </DataCardSection>
      </DataCardColumns>
    </DataCard>
  );
}
