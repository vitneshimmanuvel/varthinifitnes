"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9F5] px-4">
      <Card className="w-full max-w-md p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-[#123D2C]">
          Something went wrong
        </h1>
        <div className="mt-6">
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        </div>
      </Card>
    </div>
  );
}
