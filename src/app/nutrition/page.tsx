import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock, Droplets, Info, Utensils } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ImageFrame } from "@/components/ui/motion";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Nutrition Education",
  description:
    "Practical healthy eating education, balanced Indian meal ideas, and hydration habits authored by qualified nutrition professionals.",
};

export default async function NutritionPage(context: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await context.searchParams;
  const [user, articles] = await Promise.all([
    getCurrentUser(),
    prisma.nutritionArticle.findMany({
      where: {
        isPublished: true,
        ...(category && category !== "all"
          ? { category: category as never }
          : {}),
      },
      orderBy: { publishedAt: "desc" },
    }),
  ]);

  const categories = [
    { key: "all", label: "All Topics" },
    { key: "INDIAN_FOOD", label: "Indian Food Examples" },
    { key: "BALANCED_MEALS", label: "Balanced Meals" },
    { key: "HYDRATION", label: "Hydration" },
    { key: "HEALTHY_EATING", label: "Healthy Eating" },
    { key: "AWARENESS", label: "Nutrition Awareness" },
  ];

  const indianPlateExamples = [
    {
      title: "Morning Energiser",
      items: "2 Moong dal chillas + mint chutney + 1 katori curd",
      tag: "Protein + Fibre",
    },
    {
      title: "Balanced Lunch Thali",
      items: "2 Multigrain phulkas + toor dal + palak sabzi + cucumber koshimbir + chaas",
      tag: "Everyday Balance",
    },
    {
      title: "Evening Smart Snack",
      items: "Roasted makhana + roasted chana + seasonal fruit",
      tag: "Sustained Energy",
    },
    {
      title: "Light Recovery Dinner",
      items: "Vegetable khichdi + grilled herb paneer + sautéed beans",
      tag: "Easy Digestion",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-10 sm:px-6 md:pb-14 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#123D2C] sm:text-4xl">
            Nutrition Education
          </h1>
          <Badge variant="soft">Qualified Nutrition Educators</Badge>
        </div>

        {/* Required Educational Scope Notice */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#CBE0D3] bg-[#E6EFE9] p-4 text-xs leading-relaxed text-[#123D2C] sm:text-sm">
          <Info className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>General Education Notice:</strong> FITROOT nutrition articles provide practical lifestyle and healthy eating education for general wellness. They do not provide medical diagnosis, disease treatment, or personalised clinical diet prescriptions. Consult a physician or registered clinical dietitian for individual medical nutrition advice.
          </p>
        </div>

        {/* Category Filter Links */}
        <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {categories.map((cat) => {
            const active = (category || "all") === cat.key;
            return (
              <Link
                key={cat.key}
                href={cat.key === "all" ? "/nutrition" : `/nutrition?category=${cat.key}`}
                className={
                  active
                    ? "shrink-0 rounded-full bg-[#123D2C] px-4 py-2 text-sm font-semibold text-white shadow-sm"
                    : "shrink-0 rounded-full border border-[#DDE5DF] bg-white px-4 py-2 text-sm font-semibold text-[#38463E] hover:bg-[#E6EFE9]"
                }
              >
                {cat.label}
              </Link>
            );
          })}
        </div>

        {/* Articles Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link key={article.id} href={`/nutrition/${article.slug}`} className="group block">
              <Card className="fitroot-card-interactive flex h-full flex-col overflow-hidden rounded-3xl p-2.5">
                <ImageFrame
                  src={article.imageUrl}
                  alt={article.title}
                  aspectClassName="aspect-[16/10]"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="rounded-2xl"
                >
                  <div className="absolute left-3 top-3 z-10">
                    <Badge variant="forest">{article.category.replace(/_/g, " ")}</Badge>
                  </div>
                  <div className="absolute bottom-3 right-3 z-10 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-[#B7F36B] text-[#123D2C] opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </ImageFrame>

                <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
                  <div className="flex items-center gap-3 text-xs font-semibold text-[#5A675F]">
                    <span className="inline-flex items-center gap-1 text-[#123D2C]">
                      <Clock className="h-3.5 w-3.5" />
                      {article.readTimeMinutes} min read
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-[#123D2C]" />
                      Guide
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-[#17211B] transition-colors group-hover:text-[#123D2C]">
                    {article.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4E5C54]">
                    {article.excerpt}
                  </p>
                  <div className="mt-auto border-t border-[#ECEFE9] pt-4 text-xs">
                    <p className="font-semibold text-[#123D2C]">{article.authorName}</p>
                    <p className="text-[#5A675F]">{article.authorCredential}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Practical Indian Meal Examples & Hydration Reference */}
        <section className="mt-14 grid gap-6 lg:grid-cols-12">
          <Card className="rounded-3xl p-6 lg:col-span-8">
            <div className="flex items-center gap-2.5">
              <Utensils className="h-5 w-5 text-[#123D2C]" />
              <h2 className="font-display text-xl font-bold text-[#123D2C]">
                Balanced Indian Meal Ideas
              </h2>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {indianPlateExamples.map((ex) => (
                <div
                  key={ex.title}
                  className="fitroot-card-interactive rounded-2xl border border-[#E6ECE7] bg-[#FAFBF9] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#17211B]">
                      {ex.title}
                    </h3>
                    <Badge variant="soft">{ex.tag}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-[#4E5C54]">{ex.items}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col justify-between rounded-3xl bg-[#123D2C] p-6 text-white lg:col-span-4">
            <div>
              <div className="flex items-center gap-2.5 text-[#B7F36B]">
                <Droplets className="h-5 w-5" />
                <h2 className="font-display text-xl font-bold text-white">
                  Daily Hydration Checklist
                </h2>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-[#DCECE2]">
                <li>• 1 glass water on waking</li>
                <li>• 250–350 ml 30 min before exercise</li>
                <li>• Steady sips across workday hours</li>
                <li>• Plain chaas or nimbu pani on humid days</li>
              </ul>
            </div>
            <p className="mt-6 border-t border-white/15 pt-4 text-xs text-[#A8C4B4]">
              General hydration reference for healthy adults; follow physician limits if medically advised.
            </p>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}
