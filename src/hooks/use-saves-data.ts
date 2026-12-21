import { useSyncExternalStore } from "react";

// Read once: browsers don't reliably report changes to the setting.
const subscribe = () => () => {};

// NOTE: only Chromium has `connection`, so TypeScript's types leave it out.
const savesData = () =>
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/** Whether the visitor asks to use less data. Videos shouldn't start by themselves then. */
export function useSavesData() {
    return useSyncExternalStore(subscribe, savesData, () => false);
}
