import { CodeIcon, GlobeHemisphereWestIcon, HandPointingIcon, EyeIcon } from "@phosphor-icons/react/ssr";
import { lookAround, spinGlobe, squeezeBrackets, tap } from "@/lib/ditherMotions";

export const PROJECT_CATEGORIES = [
    {
        slug: "sfw",
        title: "Software & Web",
        icon: CodeIcon,
        motion: squeezeBrackets,
        theme: "blue" as const
    },
    {
        slug: "hdw",
        title: "Hardware & Tangibles",
        icon: HandPointingIcon,
        motion: tap,
        theme: "red" as const
    },
    {
        slug: "viz",
        title: "Visuals & Branding",
        icon: EyeIcon,
        motion: lookAround,
        theme: "green" as const
    },
    {
        slug: "biz",
        title: "Business & Ventures",
        icon: GlobeHemisphereWestIcon,
        motion: spinGlobe,
        theme: "gold" as const
    },
];

export const getProjectCategoryConfig = (value: string) => {
    const category = PROJECT_CATEGORIES.find(c => c.slug === value);
    return category
}
