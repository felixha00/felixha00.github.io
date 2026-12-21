// The fixed sets that Sanity stores and the site shows.
// NOTE: slugs and role ids are saved in Sanity, and category slugs are also in public links
// (`/projects?cat=sfw`). Titles can change freely; changing a slug or an id needs a content migration.
// Plain data and no `@/` imports, because the Sanity CLI loads this file with the schema.

export const CATEGORIES = [
    {
        slug: "sfw",
        title: "Software & Web",
        description: "Web apps, digital tools, and interactive experiences",
    },
    {
        slug: "hdw",
        title: "Hardware & Tangibles",
        description: "Physical prototypes, electronics, and tangible interfaces",
    },
    {
        slug: "viz",
        title: "Visuals & Branding",
        description: "Logos, identities, motion, and graphic systems",
    },
    {
        slug: "biz",
        title: "Business & Ventures",
        description: "Ventures, products, and entrepreneurial projects",
    },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const ROLES = [
    { id: "designer", title: "Designer" },
    { id: "engineer", title: "Engineer" },
    { id: "maker", title: "Maker" },
] as const;

export type Role = (typeof ROLES)[number]["id"];

export const isRole = (value: string): value is Role => ROLES.some(({ id }) => id === value);

export const roleTitle = (role: Role) => ROLES.find(({ id }) => id === role)!.title;
