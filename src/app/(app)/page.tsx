import type { Metadata } from "next";
import { JsonLd } from "@/components/common/JsonLd";
import { PageTransition } from "@/components/common/PageTransition";
import HomePage from "@/components/HomePage";
import { siteDescription, siteOwner } from "@/lib/site";
import { homeJsonLd } from "@/lib/structured-data";
import { getHomeSections, getProjectCounts } from "@/sanity/lib/content";

export const metadata: Metadata = {
  // NOTE: absolute, so the name leads instead of the template's "home | felix ha", which says nothing in a search result.
  title: { absolute: `${siteOwner}: designer, engineer and maker` },
  description: siteDescription,
  alternates: {
    canonical: '/',
  },
};

export const revalidate = 60;

export default async function Page() {
  const [sections, projectCounts] = await Promise.all([getHomeSections(), getProjectCounts()]);
  return (
    <PageTransition>
      <JsonLd data={homeJsonLd(sections, new Date())} />
      <HomePage sections={sections} projectCounts={projectCounts} />
    </PageTransition>
  );
}