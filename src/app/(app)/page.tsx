import type { Metadata } from "next";
import { JsonLd } from "@/components/common/JsonLd";
import { PageTransition } from "@/components/common/PageTransition";
import HomePage from "@/components/HomePage";
import { siteDescription, siteOwner } from "@/lib/site";
import { homeJsonLd } from "@/lib/structured-data";
import { client } from "@/sanity/lib/client";
import { PROFILE_QUERY } from "@/sanity/lib/queries";
import type { PROFILE_QUERY_RESULT } from "../../../sanity.types";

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
  const profile = await client.fetch<PROFILE_QUERY_RESULT>(PROFILE_QUERY);
  const sections = profile?.sections ?? [];
  return (
    <PageTransition>
      <JsonLd data={homeJsonLd(sections)} />
      <HomePage sections={sections} />
    </PageTransition>
  );
}