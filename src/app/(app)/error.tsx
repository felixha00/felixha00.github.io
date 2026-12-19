"use client";

import { PlugsIcon } from "@phosphor-icons/react";
import { useEffect } from "react";
import { StateIcon } from "@/components/common/StateIcon";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-section p-panel font-mono">
      <StateIcon icon={PlugsIcon} />
      <p className="text-xs uppercase tracking-widest text-muted-foreground">
        Something went wrong
      </p>
      <p className="text-sm text-muted-foreground">{error.message}</p>
      <Button variant="outline" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
