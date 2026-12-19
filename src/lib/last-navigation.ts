import type { RouterTransitionType } from "next";

// On the document, so that the page transitions in globals.css can tell too.
const TRAVERSAL = "data-traversal";

/** Called by `instrumentation-client.ts` when a navigation starts, before its page renders. */
export function recordNavigation(type: RouterTransitionType) {
  document.documentElement.toggleAttribute(TRAVERSAL, type === "traverse");
}

/** Whether the browser's back or forward led to the current page. False on the server and after a page load. */
export function arrivedByTraversal() {
  return typeof document !== "undefined" && document.documentElement.hasAttribute(TRAVERSAL);
}
