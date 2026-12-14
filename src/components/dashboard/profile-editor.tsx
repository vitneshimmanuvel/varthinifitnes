"use client";

import { useState } from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Input, Select, Textarea } from "@/components/ui/card";

interface ProfileProps {
  initialProfile: {
    name: string;
    email: string;
    phone: string;
    city: string;
    bio: string;
    experienceLevel: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
    weeklyWorkoutTarget: number;
    preferredTime: string;
  };
  initialGoals: {
    id: string;
    title: string;
    category: string;
    targetValue: number;
    currentValue: number;
    unit: string;
    isCompleted: boolean;
  }[];
}

export function ProfileEditor({ initialProfile, initialGoals }: ProfileProps) {
  const [profile, setProfile] = useState(initialProfile);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [goals, setGoals] = useState(initialGoals);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalCategory, setGoalCategory] = useState<"Consistency" | "Strength" | "Stamina" | "Mobility" | "Habit">("Consistency");
  const [goalTarget, setGoalTarget] = useState(4);
  const [goalUnit, setGoalUnit] = useState("workouts/week");
  const [addingGoal, setAddingGoal] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone || null,
          city: profile.city || null,
          bio: profile.bio || null,
          experienceLevel: profile.experienceLevel,
          weeklyWorkoutTarget: Number(profile.weeklyWorkoutTarget),
          preferredTime: profile.preferredTime || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to save profile.");
        return;
      }
      setSavedMsg("Profile updated.");
    } finally {
      setSaving(false);
    }
  }

  async function addGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    setAddingGoal(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: goalTitle.trim(),
          category: goalCategory,
          targetValue: Number(goalTarget),
          unit: goalUnit,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { goal: ProfileProps["initialGoals"][number] };
        setGoals((prev) => [data.goal, ...prev]);
        setGoalTitle("");
      }
    } finally {
      setAddingGoal(false);
    }
  }

  async function incrementGoal(goal: ProfileProps["initialGoals"][number]) {
    const nextVal = Math.min(goal.targetValue, goal.currentValue + 1);
    const isCompleted = nextVal >= goal.targetValue;
    const res = await fetch("/api/goals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: goal.id, currentValue: nextVal, isCompleted }),
    });
    if (res.ok) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goal.id ? { ...g, currentValue: nextVal, isCompleted } : g
        )
      );
    }
  }

  async function deleteGoal(id: string) {
    const res = await fetch(`/api/goals?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setGoals((prev) => prev.filter((g) => g.id !== id));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="p-6 lg:col-span-7">
        <h2 className="font-display text-lg font-bold text-[#123D2C]">
          Profile Details
        </h2>

        {savedMsg ? (
          <div className="mt-4 rounded-xl bg-[#E6EFE9] px-4 py-2.5 text-xs font-semibold text-[#123D2C]">
            {savedMsg}
          </div>
        ) : null}
        {error ? (
          <div className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={saveProfile} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#38463E]">
                Full Name
              </label>
              <Input
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#38463E]">
                Email
              </label>
              <Input value={profile.email} disabled />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#38463E]">
                City
              </label>
              <Input
                placeholder="Bengaluru"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#38463E]">
                Phone
              </label>
              <Input
                placeholder="+91 98450 00000"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#38463E]">
                Experience Level
              </label>
              <Select
                value={profile.experienceLevel}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    experienceLevel: e.target.value as ProfileProps["initialProfile"]["experienceLevel"],
                  })
                }
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#38463E]">
                Weekly Target
              </label>
              <Input
                type="number"
                min={1}
                max={14}
                value={profile.weeklyWorkoutTarget}
                onChange={(e) =>
                  setProfile({ ...profile, weeklyWorkoutTarget: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#38463E]">
                Preferred Time
              </label>
              <Input
                placeholder="Morning (7:00 AM)"
                value={profile.preferredTime}
                onChange={(e) => setProfile({ ...profile, preferredTime: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#38463E]">
              Short Bio
            </label>
            <Textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            />
          </div>

          <Button type="submit" loading={saving}>
            Save Profile
          </Button>
        </form>
      </Card>

      <Card className="p-6 lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">
            Personal Fitness Goals
          </h2>
          <Badge variant="neutral">User-Selected</Badge>
        </div>
        <p className="mt-2 text-xs text-[#5A675F]">
          Personal habit targets chosen by you for self-tracking — not medical recommendations.
        </p>

        <form onSubmit={addGoal} className="mt-4 space-y-3 rounded-xl bg-[#F7F9F5] p-4">
          <Input
            required
            placeholder="Goal title (e.g., 4 morning sessions/week)"
            value={goalTitle}
            onChange={(e) => setGoalTitle(e.target.value)}
          />
          <div className="grid grid-cols-3 gap-2">
            <Select
              value={goalCategory}
              onChange={(e) => setGoalCategory(e.target.value as typeof goalCategory)}
            >
              <option value="Consistency">Consistency</option>
              <option value="Strength">Strength</option>
              <option value="Stamina">Stamina</option>
              <option value="Mobility">Mobility</option>
              <option value="Habit">Habit</option>
            </Select>
            <Input
              type="number"
              min={1}
              max={500}
              value={goalTarget}
              onChange={(e) => setGoalTarget(Number(e.target.value))}
            />
            <Input
              value={goalUnit}
              onChange={(e) => setGoalUnit(e.target.value)}
              placeholder="unit"
            />
          </div>
          <Button type="submit" size="sm" loading={addingGoal} className="w-full">
            <Plus className="h-4 w-4" />
            Add Goal
          </Button>
        </form>

        <div className="mt-5 space-y-3">
          {goals.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#ECEFE9] p-3.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#17211B]">{g.title}</p>
                <p className="text-xs text-[#5A675F]">
                  {g.category} • {g.currentValue} / {g.targetValue} {g.unit}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={g.isCompleted ? "lime" : "secondary"}
                  onClick={() => incrementGoal(g)}
                >
                  {g.isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : "+1"}
                </Button>
                <button
                  type="button"
                  onClick={() => deleteGoal(g.id)}
                  aria-label="Delete goal"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5A675F] hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
