"use client";

import { CompassIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { StateScreen } from "@/components/common/StateScreen";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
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
  );
}
