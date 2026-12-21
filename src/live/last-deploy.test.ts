import { expect, test } from "vitest";
import { describeLastDeploy, shapeCommit, shapeDeployment, type VercelDeployment } from "./last-deploy";

const deployment: VercelDeployment = {
    readyState: "READY",
    createdAt: 1_000,
    buildingAt: 2_000,
    ready: 55_400,
    meta: { githubCommitSha: "a8f29c4d51", githubCommitMessage: "fix: x", githubCommitRef: "v4" },
};
const commit = (sha: string) =>
    shapeCommit({ sha, commit: { message: `${sha}\n\nbody`, author: { date: "2026-12-20T00:00:00Z" } } }, "v4");

test("never publishes the deployer's email", () => {
    const creator = { email: "someone@example.com" } as VercelDeployment["creator"];
    const answer = describeLastDeploy(shapeDeployment({ ...deployment, creator }), []);
    expect(answer.current.author).toBeNull();
    expect(JSON.stringify(answer)).not.toContain("@");
});

test("tells whether the newest commit is live", () => {
    const current = shapeDeployment(deployment);
    expect(current).toMatchObject({ sha: "a8f29c4", branch: "v4", duration: 53 });
    expect(describeLastDeploy(current, [commit("a8f29c4d51")]).isLatestDeployed).toBe(true);
    expect(describeLastDeploy(current, [commit("bbbbbbbbbb"), commit("a8f29c4d51")]).isLatestDeployed).toBe(false);
    expect(describeLastDeploy(current, []).isLatestDeployed).toBeNull();
});
