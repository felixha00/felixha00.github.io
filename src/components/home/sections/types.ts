import type { HomeSection } from "@/sanity/lib/content";

export type { HomeSection };

export type SectionOf<Type extends HomeSection["_type"]> = Extract<HomeSection, { _type: Type }>;
