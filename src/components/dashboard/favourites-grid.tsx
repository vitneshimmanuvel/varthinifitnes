"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Clock, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface FavItem {
  id: string;
  workout: {
    id: string;
    slug: string;
    title: string;
    level: string;
    durationMinutes: number;
    thumbnailUrl: string;
    categoryName: string;
  };
}

export function FavouritesGrid({ initial }: { initial: FavItem[] }) {
  const [items, setItems] = useState(initial);
  const [removingSlug, setRemovingSlug] = useState<string | null>(null);

  async function removeFavourite(slug: string) {
    setRemovingSlug(slug);
    try {
      const res = await fetch(`/api/workouts/${slug}/favourite`, { method: "POST" });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.workout.slug !== slug));
      }
    } finally {
      setRemovingSlug(null);
    }
  }

  if (items.length === 0) {
    return (
      <Card className="p-10 text-center">
        <p className="font-display text-lg font-bold text-[#123D2C]">No favourite workouts saved</p>
        <Link
          href="/workouts"
          className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#123D2C] px-5 text-sm font-semibold text-white"
        >
          Browse Workouts
        </Link>
      </Card>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} className="flex flex-col overflow-hidden">
          <Link href={`/workouts/${item.workout.slug}`} className="relative aspect-[16/10] bg-[#E6EFE9]">
            <Image
              src={item.workout.thumbnailUrl}
              alt={item.workout.title}
              fill
              className="object-cover"
            />
            <div className="absolute left-3 top-3">
              <Badge variant="forest">{item.workout.level}</Badge>
            </div>
          </Link>
          <div className="flex flex-1 flex-col p-5">
            <span className="text-xs font-semibold text-[#246B4E]">
              {item.workout.categoryName}
            </span>
            <Link
              href={`/workouts/${item.workout.slug}`}
              className="mt-1 font-display text-base font-bold text-[#17211B] hover:text-[#123D2C]"
            >
              {item.workout.title}
            </Link>
            <div className="mt-auto flex items-center justify-between pt-4">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5A675F]">
                <Clock className="h-3.5 w-3.5" />
                {item.workout.durationMinutes} min
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                loading={removingSlug === item.workout.slug}
                onClick={() => removeFavourite(item.workout.slug)}
              >
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
