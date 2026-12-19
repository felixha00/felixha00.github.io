import { Button } from "@/components/ui/button";
import GridBackground from "@/components/fluff/GridBackground";
import Link from "next/link";
import InfoCard from "@/components/InfoCard";
import ProjectCard from "@/components/ProjectCard";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Project } from "../../sanity.types";
import CategoryShortcuts from "@/components/home/CategoryShortcuts";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { HeroArt } from "@/components/home/HeroArt";
import HeroText from "@/components/home/HeroText";
import LiveCardPanel from "@/components/home/LiveCardPanel";
import ConfettiCanvas from "@/components/home/ConfettiCanvas";

type HomeProfile = {
    shortBio?: string;
    achievementsSimple?: string;
    featuredProjects?: Project[];
    links?: string;
};

type HomePageProps = {
    profile: HomeProfile;
};

export default function HomePage({ profile }: HomePageProps) {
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
                        <CategoryShortcuts />
                    </div>
                    <LiveCardPanel />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-section px-gutter">
                <InfoCard title="About" scrollingText="about" className="col-span-1">
                    <div className="p-panel h-full flex flex-col justify-between bg-muted/50 rounded-lg">
                        <article className="prose">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {profile.shortBio ?? ""}
                            </ReactMarkdown>
                        </article>
                    </div>
                </InfoCard>
                <InfoCard title="Achievements" scrollingText="achievements" className="col-span-1">
                    <div className="prose p-panel bg-muted/50 rounded-lg">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {profile.achievementsSimple ?? ""}
                        </ReactMarkdown>
                    </div>
                </InfoCard>
                <InfoCard title="Featured Projects" scrollingText="featured projects" className="col-span-1" action={
                    <Button asChild size="lg">
                        <Link href="/projects">View All Projects <ArrowRightIcon data-icon="inline-end" /></Link>
                    </Button>
                }>
                    <div className="p-card flex-col gap-section flex bg-muted/50 rounded-lg">
                        {profile.featuredProjects?.map((project) => (
                            <ProjectCard
                                key={project._id}
                                project={project}
                                imageSizes="(min-width: 1024px) 50vw, 100vw"
                            />
                        ))}
                    </div>
                </InfoCard>
                <InfoCard title="Links" scrollingText="links" className="col-span-1">
                    <div className="prose p-panel bg-muted/50 rounded-lg h-full">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {profile.links ?? ""}
                        </ReactMarkdown>
                    </div>
                </InfoCard>
            </div>
        </main>
    );
}
