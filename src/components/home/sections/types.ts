import type { PROFILE_QUERY_RESULT } from "../../../../sanity.types";

export type HomeSection = NonNullable<NonNullable<PROFILE_QUERY_RESULT>["sections"]>[number];

export type SectionOf<Type extends HomeSection["_type"]> = Extract<HomeSection, { _type: Type }>;
