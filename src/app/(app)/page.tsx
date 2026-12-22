import { JsonLd } from "@/components/common/JsonLd";
import { PageTransition } from "@/components/common/PageTransition";
import HomePage from "@/components/HomePage";
import { pageMetadata } from "@/lib/page-metadata";
import { homeTitle, siteDescription } from "@/lib/site";
import { homeJsonLd } from "@/lib/structured-data";
import { getHome, getProjectCounts } from "@/sanity/lib/content";

export const metadata = pageMetadata({ title: homeTitle, description: siteDescription, path: "/" });

export const revalidate = 60;

export default async function Page() {
  const [{ sections, updatedAt }, projectCounts] = await Promise.all([getHome(), getProjectCounts()]);
  return (
    <PageTransition>
      <JsonLd data={homeJsonLd(sections, updatedAt, new Date())} />
      <HomePage sections={sections} projectCounts={projectCounts} />
    </PageTransition>
  );
}