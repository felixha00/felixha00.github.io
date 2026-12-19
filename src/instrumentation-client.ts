import type { RouterTransitionType } from "next";
import { recordNavigation } from "@/lib/last-navigation";

export function onRouterTransitionStart(_url: string, navigationType: RouterTransitionType) {
  recordNavigation(navigationType);
}
