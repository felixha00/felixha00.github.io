"use client";

import { PlugsIcon } from "@phosphor-icons/react";
import { useEffect } from "react";
import { StateScreen } from "@/components/common/StateScreen";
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
    <StateScreen
      icon={PlugsIcon}
      label="Error"
      title="Something went wrong"
      description="This page could not load."
      action={
        <Button variant="ghost" onClick={reset}>
          Try again
        </Button>
      }
    />
  );
}
