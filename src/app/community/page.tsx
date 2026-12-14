import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CommunityHub } from "@/components/community/community-hub";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Community Events",
  description:
    "Join FITROOT walking clubs, weekend outdoor workouts, and group fitness meetups across India.",
};

export default async function CommunityPage() {
  const [user, events] = await Promise.all([
    getCurrentUser(),
    prisma.communityEvent.findMany({
      where: { isPublished: true, eventDate: { gte: new Date() } },
      orderBy: { eventDate: "asc" },
    }),
  ]);

  const regs = user
    ? await prisma.eventRegistration.findMany({
        where: { userId: user.id, status: "REGISTERED" },
        select: { eventId: true },
      })
    : [];
  const regSet = new Set(regs.map((r) => r.eventId));

  const serialized = events.map((ev) => ({
    id: ev.id,
    slug: ev.slug,
    title: ev.title,
    description: ev.description,
    category: ev.category,
    eventDate: ev.eventDate.toISOString(),
    durationMinutes: ev.durationMinutes,
    locationName: ev.locationName,
    city: ev.city,
    address: ev.address,
    mapUrl: ev.mapUrl,
    hostName: ev.hostName,
    capacity: ev.capacity,
    bookedSeats: ev.bookedSeats,
    imageUrl: ev.imageUrl,
    requiredTier: ev.requiredTier,
    isRegistered: regSet.has(ev.id),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
            Community
          </h1>
          <span className="text-sm font-medium text-[#5A675F]">
            {serialized.length} Upcoming Sessions
          </span>
        </div>

        <CommunityHub
          initialEvents={serialized}
          isLoggedIn={Boolean(user)}
          userTier={user?.activeTier ?? "FREE"}
        />
      </main>
      <Footer />
    </div>
  );
}
