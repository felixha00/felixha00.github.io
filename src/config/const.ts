import { CodeIcon, GlobeHemisphereWestIcon, HandPointingIcon, EyeIcon } from "@phosphor-icons/react/ssr";

export const PROJECT_CATEGORIES = [
    {
        slug: "sfw",
        title: "Software & Web",
        icon: CodeIcon,
        theme: "blue" as const
    },
    {
        slug: "hdw",
        title: "Hardware & Tangibles",
        icon: HandPointingIcon,
        theme: "red" as const
    },
    {
        slug: "viz",
        title: "Visuals & Branding",
        icon: EyeIcon,
        theme: "green" as const
    },
    {
        slug: "biz",
        title: "Business & Ventures",
        icon: GlobeHemisphereWestIcon,
        theme: "gold" as const
    },
];

export const getProjectCategoryConfig = (value: string) => {
    const category = PROJECT_CATEGORIES.find(c => c.slug === value);
    return category
}
