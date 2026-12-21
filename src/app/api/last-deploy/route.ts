import {
  describeLastDeploy,
  shapeCommit,
  shapeDeployment,
  type CommitEntry,
  type GitHubCommit,
  type LastDeploy,
  type VercelDeployment,
} from "@/live/last-deploy";
import { fetchUpstream, LiveError, liveRoute } from "@/live/upstream";

const VERCEL_TOKEN = process.env.VERCEL_TOKEN;
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID;
const VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID;
const VERCEL_TEAM_SLUG = process.env.VERCEL_TEAM_SLUG;
const GITHUB_OWNER =
  process.env.GITHUB_OWNER ??
  process.env.GITHUB_USERNAME ??
  process.env.VERCEL_GIT_REPO_OWNER ??
  "felixha00";
const GITHUB_REPO =
  process.env.GITHUB_REPO ??
  process.env.VERCEL_GIT_REPO_SLUG ??
  "felixha00.github.io";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

async function fetchCommits(branch: string | null): Promise<CommitEntry[]> {
  const url = new URL(
    `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/commits`
  );
  url.searchParams.set("per_page", "3");
  if (branch) url.searchParams.set("sha", branch);

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio/1.0",
  };
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;

  try {
    const commits = await fetchUpstream<GitHubCommit[]>("GitHub", url, { headers });
    return commits.map((commit) => shapeCommit(commit, branch));
  } catch (error) {
    if (!(error instanceof LiveError)) throw error;
    // The deployment is still worth showing without its commits.
    console.error(error);
    return [];
  }
}

async function readLastDeploy(): Promise<LastDeploy> {
  if (!VERCEL_TOKEN || !VERCEL_PROJECT_ID) {
    throw new LiveError("missing Vercel config", 503);
  }

  const url = new URL("https://api.vercel.com/v6/deployments");
  url.searchParams.set("projectId", VERCEL_PROJECT_ID);
  url.searchParams.set("limit", "1");
  url.searchParams.set("state", "READY");
  url.searchParams.set("target", "production");
  if (VERCEL_TEAM_ID) url.searchParams.set("teamId", VERCEL_TEAM_ID);
  else if (VERCEL_TEAM_SLUG) url.searchParams.set("slug", VERCEL_TEAM_SLUG);

  const data = await fetchUpstream<{ deployments?: VercelDeployment[] }>("Vercel", url, {
    headers: { Authorization: `Bearer ${VERCEL_TOKEN}` },
  });
  const deployments = data.deployments ?? [];
  if (!deployments.length) {
    throw new LiveError("no Vercel deployments", 404);
  }

  const current = shapeDeployment(deployments[0]);
  return describeLastDeploy(current, await fetchCommits(current.branch));
}

export const GET = liveRoute(readLastDeploy, { cacheSeconds: 0 });
