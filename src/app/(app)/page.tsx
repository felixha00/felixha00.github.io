import type { Metadata } from "next";
import { PageTransition } from "@/components/common/PageTransition";
import HomePage from "@/components/HomePage";
import { client } from "@/sanity/lib/client";
import { PROFILE_QUERY } from "@/sanity/lib/queries";

export const metadata: Metadata = {
  title: 'home',
  description: 'Felix Ha — multidisciplinary designer and developer working across software, hardware, visual branding, and ventures.',
  alternates: {
    canonical: '/',
  },
};

export const revalidate = 60;

export default async function Page() {
  const profile = await client.fetch(PROFILE_QUERY);
  return (
    <PageTransition>
      <HomePage profile={profile} />
    </PageTransition>
  );
}