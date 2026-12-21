import { PROJECT_CATEGORIES } from "@/config/project-categories";

// The order in which the hero's blocks come in after its text, in seconds.
export const FIRST_CARD_DELAY = 0.72;
export const CARD_STAGGER = 0.07;

/** Next in the stagger after the "All projects" card and the category cards. */
export const AFTER_CATEGORIES_DELAY = FIRST_CARD_DELAY + (PROJECT_CATEGORIES.length + 1) * CARD_STAGGER;
