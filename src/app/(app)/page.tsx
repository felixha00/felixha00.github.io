import type { Metadata } from "next";
import { JsonLd } from "@/components/common/JsonLd";
import { PageTransition } from "@/components/common/PageTransition";
import HomePage from "@/components/HomePage";
import { homeJsonLd } from "@/lib/structured-data";
import { client } from "@/sanity/lib/client";
import { PROFILE_QUERY } from "@/sanity/lib/queries";
import type { PROFILE_QUERY_RESULT } from "../../../sanity.types";

export const metadata: Metadata = {
  title: 'home',
  description: 'Felix Ha — multidisciplinary designer and developer working across software, hardware, visual branding, and ventures.',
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