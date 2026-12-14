import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Info } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

interface MealExample {
  meal: string;
  items: string;
  focus: string;
}

export default async function NutritionArticlePage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const [user, article] = await Promise.all([
    getCurrentUser(),
    prisma.nutritionArticle.findUnique({
      where: { slug, isPublished: true },
    }),
  ]);

  if (!article) notFound();

  const mealExamples = Array.isArray(article.mealExamples)
    ? (article.mealExamples as unknown as MealExample[])
    : [];

  const paragraphs = article.content.split("\n\n").filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <Link
          href="/nutrition"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2C] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Nutrition Education
        </Link>

        <article className="mt-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="forest">{article.category.replace(/_/g, " ")}</Badge>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5A675F]">
                <Clock className="h-3.5 w-3.5" />
                {article.readTimeMinutes} min read
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
              {article.title}
            </h1>
            <div className="text-sm text-[#4E5C54]">
              <span className="font-semibold text-[#17211B]">{article.authorName}</span> —{" "}
              {article.authorCredential}
            </div>
          </div>

          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-[#DDE5DF]">
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              className="object-cover"
            />
          </div>

          {article.keyTakeaways.length > 0 ? (
            <Card className="bg-[#F2F7F4] p-6">
              <h2 className="font-display text-lg font-bold text-[#123D2C]">
                Key Takeaways
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#24322A]">
                {article.keyTakeaways.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#123D2C]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card className="space-y-4 p-6 text-base leading-relaxed text-[#2C3A32] sm:p-8">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </Card>

          {mealExamples.length > 0 ? (
            <Card className="p-6">
              <h2 className="font-display text-lg font-bold text-[#123D2C]">
                Sample Everyday Meal Ideas
              </h2>
              <div className="mt-4 space-y-3">
                {mealExamples.map((m) => (
                  <div
                    key={m.meal + m.items}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-[#E6ECE7] bg-[#FAFBF9] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[#123D2C]">{m.meal}</p>
                      <p className="mt-0.5 text-sm text-[#38463E]">{m.items}</p>
                    </div>
                    <Badge variant="soft" className="w-fit shrink-0">
                      {m.focus}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          <div className="flex items-start gap-3 rounded-2xl border border-[#CBE0D3] bg-[#E6EFE9] p-4 text-xs leading-relaxed text-[#123D2C]">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Educational content only — not a substitute for personalised clinical nutrition advice, diagnosis, or medical treatment.
            </p>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
