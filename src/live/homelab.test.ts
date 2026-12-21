import { expect, test } from "vitest";
import { normalizeHomelab } from "./homelab";

test("reads a report and counts its VMs", () => {
    const status = normalizeHomelab({
        updatedAt: "2026-12-21T03:14:52Z",
        system: { name: "pve", status: "online", nodes: 1 },
        metrics: { cpuPct: 8.1, memoryPct: "70.7%", gpuPct: 0 },
        storagePools: [{ name: "local", usedPct: 25.1, usedText: "23.6G", totalText: "93.9G" }],
        vms: { items: [{ name: "private-a", status: "running" }, { name: "private-b", status: "stopped" }] },
    });
    expect(status).toMatchObject({
        source: "live",
        metrics: { cpuPct: 8.1, memoryPct: 70.7, diskPct: null, gpuPct: 0 },
        storagePools: [{ name: "local", usedPct: 25.1, used: "23.6G", total: "93.9G" }],
        vms: { running: 1, total: 2 },
    });
    expect(JSON.stringify(status)).not.toContain("private");
});

test.each([null, [], "text", {}])("survives a report without data: %j", (raw) => {
    expect(normalizeHomelab(raw)).toMatchObject({ storagePools: [], vms: { running: 0, total: 0 } });
});
