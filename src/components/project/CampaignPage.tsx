import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import type { Project } from "@/sanity/lib/content";
import { SanityImage } from "./SanityImage";
import { WorkCard } from "./WorkCard";

// As wide as the work column (`WORK_SIZES`), up to the picture's `max-w-3xl`.
const PICTURE_SIZES = "(min-width: 1280px) 48rem, (min-width: 1024px) 60vw, (min-width: 768px) 48rem, 100vw";

/**
 * The page a project was sold on, to scroll through in a frame. It is one long picture, cut into images that
 * are shown without gaps.
 */
export function CampaignPage({ campaign }: { campaign: Project["campaign"] }) {
    const images = campaign?.images?.filter(({ asset }) => asset) ?? [];
    if (!campaign || images.length === 0) return null;

    return (
        <WorkCard className="gap-0 py-0">
            <div className="flex min-h-12 items-center justify-between gap-section border-b border-border px-card py-cluster">
                <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Campaign page</h2>
                {campaign.url && (
                    <Button asChild variant="ghost" size="sm" className="-mr-cluster">
                        <a href={campaign.url} target="_blank" rel="noopener noreferrer">
                            See the original
                            <ArrowUpRightIcon data-icon="inline-end" />
                        </a>
                    </Button>
                )}
            </div>
            {/* White, like the page in the pictures. At either end the scrolling carries on in the site's own page. */}
            <div
                role="region"
                aria-label="Campaign page"
                tabIndex={0}
                className="h-[70dvh] overflow-y-auto bg-white outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
            >
                <div role="img" aria-label={campaign.alt} className="mx-auto max-w-3xl p-gutter md:p-panel">
                    {images.map((image) => (
                        <SanityImage key={image._key} image={image} sizes={PICTURE_SIZES} className="block w-full" />
                    ))}
                </div>
            </div>
        </WorkCard>
    );
}
