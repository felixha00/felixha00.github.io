// How the tools and technologies in a project's stack are spelled: the site shows these names, and the
// Studio warns about others. Add a new one here.
// Plain data and no `@/` imports, because the Sanity CLI loads this file with the schema.

const STACK_NAMES = [
    "Arduino",
    "Blender",
    "C",
    "Celery",
    "Chakra UI",
    "CSS",
    "Docker",
    "Electron",
    "FFmpeg",
    "Flutter",
    "Framer Motion",
    "Fusion 360",
    "HTML",
    "Illustrator",
    "Medusa",
    "MongoDB",
    "Motion",
    "Next.js",
    "Node.js",
    "Payload CMS",
    "Photoshop",
    "PostgreSQL",
    "Prisma",
    "Python",
    "QMK",
    "Radix",
    "Railway",
    "React",
    "Redux",
    "Remix",
    "Sanity",
    "Sass",
    "Supabase",
    "Tailwind CSS",
    "TypeScript",
] as const;

type StackName = (typeof STACK_NAMES)[number];

/** Other names for the same thing. Capitals, spaces, dots and hyphens never matter, so those need no entry. */
const ALIASES: Record<string, StackName> = {
    Payload: "Payload CMS",
    Postgres: "PostgreSQL",
    "Sanity.io": "Sanity",
    Tailwind: "Tailwind CSS",
};

// "+" and "#" stay, so C, C++ and C# are different.
const toKey = (name: string) => name.toLowerCase().replace(/[\s.-]/g, "");

const nameByKey = new Map<string, StackName>([
    ...STACK_NAMES.map((name) => [toKey(name), name] as const),
    ...Object.entries(ALIASES).map(([alias, name]) => [toKey(alias), name] as const),
]);

/** The listed spelling of a name, or undefined when it isn't listed. */
export const findStackName = (name: string): StackName | undefined => nameByKey.get(toKey(name));

/** A stack as the site shows it. Names that aren't listed stay as typed. */
export const spellStack = (stack: string[]) => [...new Set(stack.map((name) => findStackName(name) ?? name))];
