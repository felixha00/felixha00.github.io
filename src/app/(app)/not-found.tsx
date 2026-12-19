"use client";

import { CompassIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { StateIcon } from "@/components/common/StateIcon";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-section p-panel font-mono">
      <StateIcon icon={CompassIcon} />
      <p className="text-xs uppercase tracking-widest text-muted-foreground">
        404
      </p>
      <h1 className="font-display text-5xl">Not found</h1>
      <p className="text-sm text-muted-foreground">
        This page does not exist.
      </p>
      <Button asChild variant="outline">
        <Link href="/">Go home</Link>
      </Button>
    </main>
  );
}
