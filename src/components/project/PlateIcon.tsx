"use client";

import { StackIcon } from "@phosphor-icons/react";
import { CardWatermark } from "@/components/cards/CardWatermark";
import { getProjectCategoryConfig } from "@/config/project-categories";

/** The category's dithered icon in the plate's corner. A client component, because icons can't cross from the server as props. */
export function PlateIcon({ category }: { category: string | null }) {
    return (
        <CardWatermark
            icon={getProjectCategoryConfig(category ?? "")?.icon ?? StackIcon}
            size={448}
            density={0.3}
            revealDelay={0.3}
        />
    );
}
