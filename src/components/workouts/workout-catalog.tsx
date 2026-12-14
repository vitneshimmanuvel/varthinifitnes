"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock, Heart, CheckCircle2, Search, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, Input, Select } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface WorkoutCardItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: string;
  durationMinutes: number;
  caloriesEstimate: number;
  equipment: string[];
  thumbnailUrl: string;
  requiredTier: string;
  instructorName: string;
  category: { id: string; slug: string; name: string };
  isFavourite: boolean;
  isCompleted: boolean;
}

interface Props {
  initialWorkouts: WorkoutCardItem[];
  categories: { id: string; slug: string; name: string }[];
  isLoggedIn: boolean;
}

export function WorkoutCatalog({ initialWorkouts, categories, isLoggedIn }: Props) {
  const [workouts, setWorkouts] = useState(initialWorkouts);
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [maxDuration, setMaxDuration] = useState("all");
  const [equipmentFilter, setEquipmentFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const equipmentOptions = useMemo(() => {
    const set = new Set<string>();
    initialWorkouts.forEach((w) => w.equipment.forEach((e) => set.add(e)));
    return Array.from(set).sort();
  }, [initialWorkouts]);

  const filtered = useMemo(() => {
    return workouts.filter((w) => {
      if (category !== "all" && w.category.slug !== category) return false;
      if (level !== "all" && w.level !== level) return false;
      if (maxDuration !== "all" && w.durationMinutes > Number(maxDuration)) return false;
      if (equipmentFilter !== "all" && !w.equipment.includes(equipmentFilter)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const match =
          w.title.toLowerCase().includes(q) ||
          w.summary.toLowerCase().includes(q) ||
          w.category.name.toLowerCase().includes(q) ||
          w.instructorName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [workouts, category, level, maxDuration, equipmentFilter, query]);

  async function toggleFavourite(e: React.MouseEvent, slug: string, id: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) {
      window.location.href = `/login?redirect=/workouts`;
      return;
    }
    setTogglingId(id);
    try {
      const res = await fetch(`/api/workouts/${slug}/favourite`, { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { isFavourite: boolean };
        setWorkouts((prev) =>
          prev.map((w) => (w.id === id ? { ...w, isFavourite: data.isFavourite } : w))
        );
      }
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            category === "all"
              ? "bg-[#123D2C] text-white"
              : "border border-[#DDE5DF] bg-white text-[#38463E] hover:bg-[#E6EFE9]"
          )}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
              category === cat.slug
                ? "bg-[#123D2C] text-white"
                : "border border-[#DDE5DF] bg-white text-[#38463E] hover:bg-[#E6EFE9]"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#7E8C83]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search workouts..."
              className="pl-10"
            />
          </div>

          <Select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
            <option value="all">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </Select>

          <Select
            value={maxDuration}
            onChange={(e) => setMaxDuration(e.target.value)}
            aria-label="Duration"
          >
            <option value="all">Any Duration</option>
            <option value="20">Up to 20 min</option>
            <option value="30">Up to 30 min</option>
            <option value="45">Up to 45 min</option>
          </Select>

          <Select
            value={equipmentFilter}
            onChange={(e) => setEquipmentFilter(e.target.value)}
            aria-label="Equipment"
          >
            <option value="all">All Equipment</option>
            {equipmentOptions.map((eq) => (
              <option key={eq} value={eq}>
                {eq}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#123D2C]">
            No matching workouts
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setLevel("all");
              setMaxDuration("all");
              setEquipmentFilter("all");
              setQuery("");
            }}
            className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#123D2C] px-4 text-sm font-semibold text-white"
          >
            Reset filters
          </button>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((w) => (
            <Link key={w.id} href={`/workouts/${w.slug}`} className="group">
              <Card className="flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E6EFE9]">
                  <Image
                    src={w.thumbnailUrl}
                    alt={w.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <Badge variant="forest">{w.level}</Badge>
                    {w.requiredTier !== "FREE" ? (
                      <Badge variant="lime">
                        <Lock className="h-3 w-3" />
                        {w.requiredTier}
                      </Badge>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    disabled={togglingId === w.id}
                    onClick={(e) => toggleFavourite(e, w.slug, w.id)}
                    aria-label="Save favourite"
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#123D2C] shadow-sm transition-transform hover:scale-105"
                  >
                    <Heart
                      className={cn(
                        "h-4 w-4",
                        w.isFavourite ? "fill-[#123D2C] text-[#123D2C]" : "text-[#4E5C54]"
                      )}
                    />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#246B4E]">
                      {w.category.name}
                    </span>
                    {w.isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#123D2C]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completed
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#17211B] group-hover:text-[#123D2C]">
                    {w.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#4E5C54]">{w.summary}</p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEFE9] pt-4 text-xs font-medium text-[#5A675F]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#123D2C]" />
                      {w.durationMinutes} min • ~{w.caloriesEstimate} kcal
                    </span>
                    <span>{w.equipment.join(", ") || "No Equipment"}</span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
