"use client";

import { CompassIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { StateScreen } from "@/components/common/StateScreen";
import { Button } from "@/components/ui/button";
import { siteName } from "@/lib/site";

export default function NotFound() {
  return (
    <>
      {/* NOTE: a client component can't export `metadata`, and a page's metadata is dropped once it calls
          `notFound()`, so the title is set here; React moves it into <head>. */}
      <title>{`Page not found | ${siteName}`}</title>
      <StateScreen
        icon={CompassIcon}
        label="404"
        title="Page not found"
        description="It may have moved, or the address is wrong."
        action={
          <Button asChild variant="link">
            <Link href="/">Back to home</Link>
          </Button>
        }
      />
    </>
  );
}
