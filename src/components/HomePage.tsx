import GridBackground from "@/components/fluff/GridBackground";
import CategoryShortcuts from "@/components/home/CategoryShortcuts";
import { HeroArt } from "@/components/home/HeroArt";
import HeroText from "@/components/home/HeroText";
import LiveCardPanel from "@/components/home/LiveCardPanel";
import ConfettiCanvas from "@/components/home/ConfettiCanvas";
import { HomeSections } from "@/components/home/sections/HomeSections";
import type { HomeSection } from "@/components/home/sections/types";
import type { ProjectCounts } from "@/sanity/lib/content";

export default function HomePage({ sections, projectCounts }: { sections: HomeSection[]; projectCounts: ProjectCounts }) {
    return (
        <main className="h-full flex grow flex-col">
            <ConfettiCanvas />
            <div
                id="hero-div"
                className="hero-div flex items-start justify-center relative md:grow md:h-screen gap-columns overflow-hidden p-0 md:p-gutter pt-lead-in md:pt-navbar"
            >
                <GridBackground className="mask-[linear-gradient(to_bottom,black_50%,transparent)] md:mask-none md:mt-navbar md:border-muted md:border md:m-gutter md:bg-background" />
                <div className="grid md:h-full w-full grid-cols-1 md:grid-cols-2 md:grid-rows-[minmax(0,1fr)] gap-0">
                    <div className="flex flex-col w-full md:h-full p-gutter gap-section">
                        <div className="relative flex-1 max-md:pb-section">
                            <HeroArt />
                            <HeroText />
                        </div>
                        <CategoryShortcuts counts={projectCounts} />
                    </div>
                    <LiveCardPanel />
                </div>
            </div>

            <HomeSections sections={sections} />
        </main>
    );
}
