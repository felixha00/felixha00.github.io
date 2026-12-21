export type VercelDeployment = {
  uid?: string;
  state?: string;
  readyState?: string;
  createdAt?: number;
  created?: number;
  buildingAt?: number;
  ready?: number;
  meta?: Record<string, string | undefined>;
  creator?: {
    username?: string;
    githubLogin?: string;
  };
};

export type DeployEntry = {
  sha: string | null;
  message: string | null;
  branch: string | null;
  author: string | null;
  state: string;
  createdAt: number | null;
  readyAt: number | null;
  duration: number | null;
};

export type CommitEntry = {
  sha: string;
  message: string;
  branch: string | null;
  author: string | null;
  committedAt: number | null;
};

export type GitHubCommit = {
  sha: string;
  commit: {
    message?: string;
    author?: {
      name?: string;
      date?: string;
    };
    committer?: {
      date?: string;
    };
  };
  author?: {
    login?: string;
  };
};

function valueOrNull(value: number | undefined): number | null {
  return typeof value === "number" ? value : null;
}

export function shapeDeployment(deployment: VercelDeployment): DeployEntry {
  const meta = deployment.meta ?? {};
  const createdAt = valueOrNull(deployment.createdAt ?? deployment.created);
  const readyAt = valueOrNull(deployment.ready);
  const buildingAt = valueOrNull(deployment.buildingAt);

  return {
    sha: meta.githubCommitSha?.slice(0, 7) ?? null,
    message: meta.githubCommitMessage ?? null,
    branch: meta.githubCommitRef ?? meta.gitBranch ?? null,
    author:
      meta.githubCommitAuthorName ??
      deployment.creator?.githubLogin ??
      deployment.creator?.username ??
      null,
    state: deployment.readyState ?? deployment.state ?? "UNKNOWN",
    createdAt,
    readyAt,
    duration:
      readyAt != null && buildingAt != null
        ? Math.round((readyAt - buildingAt) / 1000)
        : null,
  };
}

export function shapeCommit(commit: GitHubCommit, branch: string | null): CommitEntry {
  const committedAt =
    Date.parse(commit.commit.author?.date ?? commit.commit.committer?.date ?? "") ||
    null;

  return {
    sha: commit.sha.slice(0, 7),
    message: commit.commit.message?.split("\n")[0] ?? "n/a",
    branch,
    author: commit.author?.login ?? commit.commit.author?.name ?? null,
    committedAt,
  };
}

/** What `/api/last-deploy` answers. */
export type LastDeploy = {
  current: DeployEntry;
  latestCommit: CommitEntry | null;
  recentCommits: CommitEntry[];
  /** Null when either commit is unknown. */
  isLatestDeployed: boolean | null;
};

/** `commits` are the newest of the deployed branch, newest first. */
export function describeLastDeploy(current: DeployEntry, commits: CommitEntry[]): LastDeploy {
  const [latestCommit = null, ...recentCommits] = commits;
  return {
    current,
    latestCommit,
    recentCommits: recentCommits.slice(0, 2),
    isLatestDeployed: latestCommit && current.sha ? latestCommit.sha === current.sha : null,
  };
}
