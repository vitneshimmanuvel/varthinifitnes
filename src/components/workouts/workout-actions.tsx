"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Heart, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  slug: string;
  defaultDuration: number;
  initialFavourite: boolean;
  initialCompletionsCount: number;
  isLoggedIn: boolean;
  canAccess: boolean;
  requiredTier: string;
}

export function WorkoutActions({
  slug,
  defaultDuration,
  initialFavourite,
  initialCompletionsCount,
  isLoggedIn,
  canAccess,
  requiredTier,
}: Props) {
  const router = useRouter();
  const [isFavourite, setIsFavourite] = useState(initialFavourite);
  const [completionsCount, setCompletionsCount] = useState(initialCompletionsCount);
  const [notes, setNotes] = useState("");
  const [favLoading, setFavLoading] = useState(false);
  const [compLoading, setCompLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFavourite() {
    if (!isLoggedIn) {
      router.push(`/login?redirect=/workouts/${slug}`);
      return;
    }
    setFavLoading(true);
    try {
      const res = await fetch(`/api/workouts/${slug}/favourite`, { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { isFavourite: boolean };
        setIsFavourite(data.isFavourite);
      }
    } finally {
      setFavLoading(false);
    }
  }

  async function handleComplete(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push(`/login?redirect=/workouts/${slug}`);
      return;
    }
    setCompLoading(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch(`/api/workouts/${slug}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          durationMinutes: defaultDuration,
          notes: notes.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to log completion.");
        return;
      }
      setCompletionsCount((c) => c + 1);
      setNotes("");
      setFeedback("Workout logged to your activity history.");
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setCompLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {!canAccess ? (
        <div className="rounded-2xl border border-[#123D2C]/20 bg-[#E6EFE9] p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#123D2C]">
            <Lock className="h-4 w-4" />
            <span>{requiredTier} Membership Required</span>
          </div>
          <Link
            href={`/membership?plan=${requiredTier}`}
            className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#123D2C] text-sm font-semibold text-white hover:bg-[#1A523B]"
          >
            Upgrade to {requiredTier}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleComplete} className="space-y-3">
          <Input
            placeholder="Optional session note..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={250}
          />
          <Button type="submit" variant="lime" loading={compLoading} className="w-full">
            <CheckCircle2 className="h-4 w-4" />
            Mark Workout Completed
          </Button>
        </form>
      )}

      <Button
        type="button"
        variant="outline"
        loading={favLoading}
        onClick={handleFavourite}
        className="w-full"
      >
        <Heart className={cn("h-4 w-4", isFavourite && "fill-[#123D2C] text-[#123D2C]")} />
        {isFavourite ? "Saved in Favourites" : "Save to Favourites"}
      </Button>

      {completionsCount > 0 ? (
        <p className="text-center text-xs font-semibold text-[#123D2C]">
          Completed {completionsCount} {completionsCount === 1 ? "time" : "times"}
        </p>
      ) : null}

      {feedback ? (
        <div className="rounded-xl bg-[#E6EFE9] px-3.5 py-2.5 text-xs font-semibold text-[#123D2C]">
          {feedback}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      ) : null}
    </div>
  );
}
