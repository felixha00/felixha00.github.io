import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import { NEXT_PROJECT } from "@/components/common/PageTransition";
import { urlFor } from "@/sanity/lib/image";
import type { PROJECT_SEQUENCE_QUERY_RESULT } from "../../../sanity.types";

const THUMBNAIL_SIZE = 40;

/** Leads to the next project in the list. */
export function NextProject({ project }: { project: PROJECT_SEQUENCE_QUERY_RESULT[number] }) {
    return (
        <Item asChild variant="outline" className="p-control bg-card hover:border-ring hover:bg-card">
            <Link href={`/projects/${project.slug}`} transitionTypes={[NEXT_PROJECT]}>
                {project.image?.asset && (
                    // NOTE: `!`, because Item aligns media to the top of a description, which sets a thumbnail off centre.
                    <ItemMedia variant="image" className="translate-y-0! self-center!">
                        <Image
                            src={urlFor(project.image).width(THUMBNAIL_SIZE * 2).height(THUMBNAIL_SIZE * 2).url()}
                            alt=""
                            width={THUMBNAIL_SIZE}
                            height={THUMBNAIL_SIZE}
                        />
                    </ItemMedia>
                )}
                <ItemContent className="min-w-0 gap-0">
                    <ItemDescription>Next project</ItemDescription>
                    <ItemTitle>{project.title}</ItemTitle>
                </ItemContent>
                <ItemActions className="self-start">
                    <ArrowRightIcon className="size-4 transition-transform group-hover/item:translate-x-0.5" />
                </ItemActions>
            </Link>
        </Item>
    );
}
