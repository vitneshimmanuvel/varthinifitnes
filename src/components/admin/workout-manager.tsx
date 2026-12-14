"use client";

import { useState } from "react";
import { Plus, Trash2, Eye, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Input, Select, Textarea } from "@/components/ui/card";

interface WorkoutRow {
  id: string;
  slug: string;
  title: string;
  level: string;
  durationMinutes: number;
  requiredTier: string;
  videoUrl: string | null;
  isPublished: boolean;
  category: { name: string };
  _count: { completions: number; favourites: number };
}

export function AdminWorkoutManager({
  initialWorkouts,
  categories,
}: {
  initialWorkouts: WorkoutRow[];
  categories: { id: string; name: string }[];
}) {
  const [workouts, setWorkouts] = useState(initialWorkouts);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [level, setLevel] = useState<"BEGINNER" | "INTERMEDIATE" | "ADVANCED">("BEGINNER");
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [equipment, setEquipment] = useState("Exercise Mat");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("/images/workout-strength.jpg");
  const [requiredTier, setRequiredTier] = useState<"FREE" | "DIGITAL" | "HYBRID">("FREE");
  const [instructorName, setInstructorName] = useState("FITROOT Coach");

  async function createWorkout(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          categoryId,
          level,
          durationMinutes: Number(durationMinutes),
          equipment: equipment
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          videoUrl: videoUrl.trim() || "",
          thumbnailUrl,
          requiredTier,
          instructorName,
          instructions: [
            { step: 1, title: "Warm-Up", duration: "4 min", cues: "Dynamic joint prep and light movement." },
            { step: 2, title: "Main Training Block", duration: `${Math.max(10, Number(durationMinutes) - 8)} min`, cues: "Perform controlled reps with steady breathing." },
            { step: 3, title: "Cool-Down Stretch", duration: "4 min", cues: "Gentle static stretching and breathing recovery." },
          ],
          safetyGuidance: [
            "Maintain neutral posture and stop immediately if you feel sharp pain or dizziness.",
            "Modify intensity to match your current fitness level and hydrate as needed.",
          ],
          isPublished: true,
        }),
      });
      const data = (await res.json()) as { error?: string; workout?: WorkoutRow };
      if (!res.ok || !data.workout) {
        setError(data.error || "Failed to create workout");
        return;
      }
      setWorkouts((prev) => [
        { ...data.workout!, _count: { completions: 0, favourites: 0 } },
        ...prev,
      ]);
      setShowForm(false);
      setTitle("");
      setSummary("");
      setVideoUrl("");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(w: WorkoutRow) {
    const res = await fetch(`/api/admin/workouts/${w.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !w.isPublished }),
    });
    if (res.ok) {
      setWorkouts((prev) =>
        prev.map((item) =>
          item.id === w.id ? { ...item, isPublished: !w.isPublished } : item
        )
      );
    }
  }

  async function deleteWorkout(id: string) {
    const res = await fetch(`/api/admin/workouts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setWorkouts((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-[#123D2C]">
          Workout Management
        </h1>
        <Button type="button" onClick={() => setShowForm((v) => !v)}>
          <Plus className="h-4 w-4" />
          New Workout
        </Button>
      </div>

      {showForm ? (
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">Create Workout</h2>
          {error ? (
            <div className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          ) : null}
          <form onSubmit={createWorkout} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Workout title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <div className="sm:col-span-2">
              <Textarea
                required
                rows={2}
                placeholder="Workout summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <Select value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </Select>
            <Select
              value={requiredTier}
              onChange={(e) => setRequiredTier(e.target.value as typeof requiredTier)}
            >
              <option value="FREE">Free Tier</option>
              <option value="DIGITAL">Digital Tier</option>
              <option value="HYBRID">Hybrid Tier</option>
            </Select>
            <Input
              type="number"
              min={5}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              placeholder="Duration (min)"
            />
            <Input
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              placeholder="Equipment (comma separated)"
            />
            <Input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Video embed URL (YouTube/Vimeo/Cloudinary)"
            />
            <Input
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="Thumbnail URL"
            />
            <Input
              value={instructorName}
              onChange={(e) => setInstructorName(e.target.value)}
              placeholder="Coach name"
            />
            <div className="flex items-center gap-2">
              <Button type="submit" loading={saving}>
                Publish Workout
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DDE5DF] bg-[#F7F9F5] text-xs font-bold uppercase text-[#5A675F]">
                <th className="px-5 py-3.5">Workout</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Level / Tier</th>
                <th className="px-5 py-3.5">Completions</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {workouts.map((w) => (
                <tr key={w.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#17211B]">{w.title}</p>
                    <p className="text-xs text-[#5A675F]">
                      {w.durationMinutes} min • {w.videoUrl ? "Video linked" : "No video"}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-[#4E5C54]">{w.category.name}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1.5">
                      <Badge variant="soft">{w.level}</Badge>
                      <Badge variant="neutral">{w.requiredTier}</Badge>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-semibold text-[#123D2C]">
                    {w._count.completions}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={w.isPublished ? "lime" : "neutral"}>
                      {w.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => togglePublish(w)}
                      >
                        {w.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteWorkout(w.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
