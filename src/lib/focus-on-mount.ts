/**
 * A ref for something that replaces what the visitor just pressed, so the keyboard focus isn't lost.
 * NOTE: one shared function, because a ref that changes runs again and would pull the focus back.
 */
export const focusOnMount = (element: HTMLElement | null) => element?.focus({ preventScroll: true });
