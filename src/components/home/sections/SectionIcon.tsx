"use client";

import {
    BriefcaseIcon,
    LinkIcon,
    NewspaperIcon,
    SquaresFourIcon,
    TrophyIcon,
    UserIcon,
    type Icon,
} from "@phosphor-icons/react";
import { CardWatermark } from "@/components/cards/CardWatermark";
import type { HomeSection } from "./types";

// Looked up here, because icons can't cross from the server as props.
const ICONS: Record<HomeSection["_type"], Icon> = {
    textSection: UserIcon,
    figuresSection: TrophyIcon,
    timelineSection: BriefcaseIcon,
    projectsSection: SquaresFourIcon,
    mentionsSection: NewspaperIcon,
    linksSection: LinkIcon,
};

/** The watermark of a section's name band, cut off by its top right corner like the ones on the cards. */
export function SectionIcon({ type }: { type: HomeSection["_type"] }) {
    return <CardWatermark icon={ICONS[type]} size={128} density={0.4} />;
}
