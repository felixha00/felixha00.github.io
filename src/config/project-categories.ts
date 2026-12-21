import type { Icon } from "@phosphor-icons/react";
import { CodeIcon, GlobeHemisphereWestIcon, HandPointingIcon, EyeIcon } from "@phosphor-icons/react/ssr";
import { lookAround, spinGlobe, squeezeBrackets, tap, type DitherMotion } from "@/lib/ditherMotions";
import { CATEGORIES, type CategorySlug } from "./taxonomy";

/** How each category looks. */
const APPEARANCE: Record<CategorySlug, { icon: Icon; motion: DitherMotion }> = {
    sfw: { icon: CodeIcon, motion: squeezeBrackets },
    hdw: { icon: HandPointingIcon, motion: tap },
    viz: { icon: EyeIcon, motion: lookAround },
    biz: { icon: GlobeHemisphereWestIcon, motion: spinGlobe },
};

export const PROJECT_CATEGORIES = CATEGORIES.map((category) => ({ ...category, ...APPEARANCE[category.slug] }));

export const getProjectCategoryConfig = (slug: string) =>
    PROJECT_CATEGORIES.find((category) => category.slug === slug);
