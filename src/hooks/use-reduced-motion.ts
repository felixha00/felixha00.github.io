import { useMediaQuery } from "./use-media-query"

/**
 * Whether the visitor asks for reduced motion. Use this instead of the hook in
 * `motion/react`, which warns in development whenever the setting is on and
 * does not follow changes to it.
 */
export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)")
}
