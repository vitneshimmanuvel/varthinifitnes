import { prisma } from "@/lib/db";
import { AdminNutritionManager } from "@/components/admin/nutrition-manager";

export const dynamic = "force-dynamic";

export default async function AdminNutritionPage() {
  const articles = await prisma.nutritionArticle.findMany({
    orderBy: { publishedAt: "desc" },
    select: {
      id: true,
      title: true,
      category: true,
      authorName: true,
      authorCredential: true,
      readTimeMinutes: true,
      isPublished: true,
    },
  });

  return <AdminNutritionManager initialArticles={articles} />;
}
