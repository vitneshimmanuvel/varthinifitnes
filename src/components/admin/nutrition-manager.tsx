"use client";

import { useState } from "react";
import { Plus, Trash2, Eye, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Input, Select, Textarea } from "@/components/ui/card";

interface ArticleRow {
  id: string;
  title: string;
  category: string;
  authorName: string;
  authorCredential: string;
  readTimeMinutes: number;
  isPublished: boolean;
}

export function AdminNutritionManager({ initialArticles }: { initialArticles: ArticleRow[] }) {
  const [articles, setArticles] = useState(initialArticles);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<"HEALTHY_EATING" | "BALANCED_MEALS" | "INDIAN_FOOD" | "HYDRATION" | "AWARENESS">("INDIAN_FOOD");
  const [authorName, setAuthorName] = useState("Dt. Kavita Rao");
  const [authorCredential, setAuthorCredential] = useState("Registered Dietitian (RD)");

  async function createArticle(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/nutrition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          excerpt,
          content,
          category,
          authorName,
          authorCredential,
          readTimeMinutes: 5,
          imageUrl: "/images/nutrition-indian.jpg",
          keyTakeaways: [
            "Focus on consistent everyday home-cooked meals.",
            "This guide is for general nutrition education, not medical treatment.",
          ],
          isPublished: true,
        }),
      });
      const data = (await res.json()) as { error?: string; article?: ArticleRow };
      if (!res.ok || !data.article) {
        setError(data.error || "Failed to publish article");
        return;
      }
      setArticles((prev) => [data.article!, ...prev]);
      setShowForm(false);
      setTitle("");
      setExcerpt("");
      setContent("");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(a: ArticleRow) {
    const res = await fetch(`/api/admin/nutrition/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !a.isPublished }),
    });
    if (res.ok) {
      setArticles((prev) =>
        prev.map((item) =>
          item.id === a.id ? { ...item, isPublished: !a.isPublished } : item
        )
      );
    }
  }

  async function deleteArticle(id: string) {
    const res = await fetch(`/api/admin/nutrition/${id}`, { method: "DELETE" });
    if (res.ok) {
      setArticles((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-[#123D2C]">
          Nutrition Articles
        </h1>
        <Button type="button" onClick={() => setShowForm((v) => !v)}>
          <Plus className="h-4 w-4" />
          New Article
        </Button>
      </div>

      {showForm ? (
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">Create Article</h2>
          {error ? (
            <div className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          ) : null}
          <form onSubmit={createArticle} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Article title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Select value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
              <option value="INDIAN_FOOD">Indian Food Examples</option>
              <option value="BALANCED_MEALS">Balanced Meals</option>
              <option value="HYDRATION">Hydration</option>
              <option value="HEALTHY_EATING">Healthy Eating</option>
              <option value="AWARENESS">Nutrition Awareness</option>
            </Select>
            <Input
              required
              placeholder="Author name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
            <Input
              required
              placeholder="Author credential"
              value={authorCredential}
              onChange={(e) => setAuthorCredential(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                required
                placeholder="Short excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Textarea
                required
                rows={5}
                placeholder="Educational article content (separate paragraphs with blank lines)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" loading={saving}>
                Publish Article
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="divide-y divide-[#ECEFE9]">
        {articles.map((a) => (
          <div
            key={a.id}
            className="flex flex-wrap items-center justify-between gap-4 p-5"
          >
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="soft">{a.category.replace(/_/g, " ")}</Badge>
                <Badge variant={a.isPublished ? "lime" : "neutral"}>
                  {a.isPublished ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="mt-1.5 font-display text-base font-bold text-[#17211B]">
                {a.title}
              </p>
              <p className="text-xs text-[#5A675F]">
                {a.authorName} — {a.authorCredential}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="sm" onClick={() => togglePublish(a)}>
                {a.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => deleteArticle(a.id)}>
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
