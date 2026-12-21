import type { ComponentType, ReactNode } from "react";
import { FiguresSection } from "./FiguresSection";
import { LinksSection } from "./LinksSection";
import { MentionsSection } from "./MentionsSection";
import { AllProjectsButton, ProjectsSection } from "./ProjectsSection";
import { SheetSection } from "./SheetSection";
import { TextSection } from "./TextSection";
import { hasPlaceableEntry, TimelineSection } from "./TimelineSection";
import type { HomeSection, SectionOf } from "./types";

type SectionDefinition<Section> = {
    Content: ComponentType<{ section: Section }>;
    /** Sections without content are left out, name included. */
    hasContent: (section: Section) => boolean;
    /** Shown at the right end of the section's name band. */
    action?: ReactNode;
};

const SECTIONS: { [Type in HomeSection["_type"]]: SectionDefinition<SectionOf<Type>> } = {
    textSection: { Content: TextSection, hasContent: ({ body }) => Boolean(body?.trim()) },
    figuresSection: { Content: FiguresSection, hasContent: ({ groups }) => Boolean(groups?.length) },
    timelineSection: { Content: TimelineSection, hasContent: hasPlaceableEntry },
    projectsSection: {
        Content: ProjectsSection,
        hasContent: ({ projects }) => Boolean(projects?.length),
        action: <AllProjectsButton />,
    },
    mentionsSection: { Content: MentionsSection, hasContent: ({ mentions }) => mentions.length > 0 },
    linksSection: { Content: LinksSection, hasContent: ({ links }) => Boolean(links?.length) },
};

// NOTE: the cast is safe because SECTIONS pairs each type with its own definition, which TypeScript
// can't follow through a lookup. Undefined for a type added in Sanity before the site knows it.
const definitionOf = (section: HomeSection) =>
    SECTIONS[section._type] as SectionDefinition<HomeSection> | undefined;

/** The sheet below the hero. Its sections and their order come from the profile in Sanity. */
export function HomeSections({ sections }: { sections: HomeSection[] }) {
    const shown = sections.flatMap((section) => {
        const definition = definitionOf(section);
        return definition?.hasContent(section) ? [{ section, ...definition }] : [];
    });
    if (shown.length === 0) return null;

    return (
        // Hangs from the bottom edge of the hero's frame and draws its first rule over it.
        <div className="relative border-t md:mx-gutter md:mt-[calc(-1*var(--spacing-gutter)-1px)] md:border-x">
            {shown.map(({ section, Content, action }) => (
                <SheetSection key={section._key} section={section} action={action}>
                    <Content section={section} />
                </SheetSection>
            ))}
        </div>
    );
}
