import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  HomeExperience,
  type HomeTestimonial,
} from "@/components/marketing/home-experience";
import type { FaqItem } from "@/components/marketing/faq-accordion";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, workouts, events, memberships, siteContents] = await Promise.all([
    getCurrentUser(),
    prisma.workout.findMany({
      where: { isPublished: true },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.communityEvent.findMany({
      where: { isPublished: true, eventDate: { gte: new Date() } },
      orderBy: { eventDate: "asc" },
      take: 3,
    }),
    prisma.membership.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.siteContent.findMany({
      where: { key: { in: ["home_faqs", "sample_testimonials"] }, isActive: true },
    }),
  ]);

  const faqRecord = siteContents.find((c) => c.key === "home_faqs");
  const testimonialRecord = siteContents.find((c) => c.key === "sample_testimonials");

  const faqs: FaqItem[] = Array.isArray(faqRecord?.content)
    ? (faqRecord.content as unknown as FaqItem[])
    : [];

  const testimonials: HomeTestimonial[] = Array.isArray(testimonialRecord?.content)
    ? (testimonialRecord.content as unknown as HomeTestimonial[])
    : [];

  const faqJsonLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}

      <Navbar user={user} />

      <HomeExperience
        isLoggedIn={Boolean(user)}
        workouts={workouts.map((w) => ({
          id: w.id,
          slug: w.slug,
          title: w.title,
          level: w.level,
          requiredTier: w.requiredTier,
          durationMinutes: w.durationMinutes,
          equipment: w.equipment,
          thumbnailUrl: w.thumbnailUrl,
          categoryName: w.category.name,
        }))}
        events={events.map((ev) => ({
          id: ev.id,
          title: ev.title,
          category: ev.category,
          eventDate: ev.eventDate.toISOString(),
          locationName: ev.locationName,
          city: ev.city,
          capacity: ev.capacity,
          bookedSeats: ev.bookedSeats,
          imageUrl: ev.imageUrl,
        }))}
        memberships={memberships.map((m) => ({
          id: m.id,
          tier: m.tier,
          name: m.name,
          monthlyPriceInr: m.monthlyPriceInr,
          features: m.features,
          isHighlighted: m.isHighlighted,
        }))}
        testimonials={testimonials}
        faqs={faqs}
      />

      <Footer />
    </div>
  );
}
