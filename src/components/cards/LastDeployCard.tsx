"use client";

import { useEffect, useState } from "react";
import { createGlobalState } from "react-use";
import { Skeleton } from "@/components/ui/skeleton";
import { GitBranchIcon, RocketIcon, TimerIcon } from "@phosphor-icons/react";
import {
  DataCard,
  DataCardAside,
  DataCardError,
  DataCardFact,
  DataCardFacts,
  DataCardHeadline,
  DataCardLabel,
  DataCardSection,
} from "@/components/cards/DataCard";
import { Status } from "@/components/cards/Status";
import { timeAgo } from "@/lib/time-ago";

type DeployEntry = {
  sha: string | null;
  message: string | null;
  branch: string | null;
  author: string | null;
  state: string;
  createdAt: number | null;
  readyAt: number | null;
  duration: number | null;
};

type CommitEntry = {
  sha: string;
  message: string;
  committedAt: number | null;
};

type DeployData = {
  current: DeployEntry;
  latestCommit: CommitEntry | null;
  recentCommits: CommitEntry[];
  isLatestDeployed: boolean | null;
};

function fmtDate(ms: number | null): string {
  if (ms == null) return "n/a";
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Git's convention: the first line is the subject, the body follows a blank line.
function splitMessage(message: string): { subject: string; body: string } {
  const [subject = "", ...rest] = message.split("\n");
  return { subject, body: rest.join("\n").trim() };
}

// Outlives the card, so a visitor who returns sees the last data at once and not the skeleton.
const useLastDeployData = createGlobalState<DeployData | null>(null);

export function LastDeployCard() {
  const [data, setData] = useLastDeployData();
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/last-deploy")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setData)
      .catch(() => setError(true));
  }, [setData]);

  if (error && !data) {
    return (
      <DataCard title="Last Deploy">
        <DataCardError>Deploy data is unavailable right now.</DataCardError>
      </DataCard>
    );
  }

  if (!data) {
    return (
      <DataCard title="Last Deploy">
        <DataCardHeadline detail={<Skeleton className="h-3 w-14" />}>
          <Skeleton className="h-6 w-24" />
        </DataCardHeadline>
        <DataCardSection priority={1} divided className="flex flex-col gap-inline">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </DataCardSection>
        <DataCardSection priority={2} divided className="flex flex-col gap-inline">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </DataCardSection>
      </DataCard>
    );
  }

  const { current, latestCommit, recentCommits, isLatestDeployed } = data;
  const isReady = current.state === "READY";
  const commit = latestCommit ?? { sha: current.sha ?? "n/a", message: current.message ?? "n/a" };
  const deployedIsLatest = isLatestDeployed ?? latestCommit == null;
  // Only the deployment carries the full message; commits come with their subject.
  const { subject, body } = splitMessage(
    deployedIsLatest && current.message ? current.message : commit.message
  );

  return (
    <DataCard title="Last Deploy" icon={RocketIcon}>
      <DataCardHeadline
        detail={
          <Status tone={isReady ? "ok" : "warn"} pulse={isReady}>
            <span className="capitalize">{current.state.toLowerCase()}</span>
          </Status>
        }
        aside={
          <>
            {current.branch ? (
              <DataCardAside icon={GitBranchIcon} label="Branch">
                {current.branch}
              </DataCardAside>
            ) : null}
            {current.duration != null ? (
              <DataCardAside icon={TimerIcon} label="Build time">
                {current.duration}s
              </DataCardAside>
            ) : null}
          </>
        }
      >
        <div className="font-display text-2xl leading-none">{timeAgo(current.readyAt)}</div>
      </DataCardHeadline>

      <DataCardSection priority={1} divided className="flex flex-col gap-inline">
        {deployedIsLatest ? null : <DataCardLabel summary="not deployed yet">Latest commit</DataCardLabel>}
        <p className="line-clamp-2 text-sm">{subject}</p>
        {body ? (
          <DataCardSection priority={3} extra>
            <p className="line-clamp-4 text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
              {body}
            </p>
          </DataCardSection>
        ) : null}
      </DataCardSection>

      <DataCardSection priority={2} divided>
        <DataCardFacts>
          <DataCardFact label="Commit" priority={2}>
            {commit.sha}
          </DataCardFact>
          {!deployedIsLatest && current.sha ? (
            <DataCardFact label="Live commit" priority={2}>
              {current.sha}
            </DataCardFact>
          ) : null}
          <DataCardFact label="Deployed" priority={2}>
            {fmtDate(current.createdAt)}
          </DataCardFact>
          {current.author ? (
            <DataCardFact label="Author" priority={2}>
              {current.author}
            </DataCardFact>
          ) : null}
        </DataCardFacts>
      </DataCardSection>

      {recentCommits.length > 0 ? (
        <DataCardSection priority={4} divided className="flex flex-col gap-inline">
          <DataCardLabel>Previous commits</DataCardLabel>
          {recentCommits.map((entry, i) => (
            <DataCardSection
              key={entry.sha}
              priority={4 + i}
              className="flex items-baseline justify-between gap-stack text-xs"
            >
              <span className="min-w-0 truncate">{entry.message}</span>
              <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                {timeAgo(entry.committedAt)}
              </span>
            </DataCardSection>
          ))}
        </DataCardSection>
      ) : null}
    </DataCard>
  );
}
