import { prisma } from "@/lib/db";
import { AdminEventManager } from "@/components/admin/event-manager";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const events = await prisma.communityEvent.findMany({
    include: {
      registrations: {
        where: { status: "REGISTERED" },
        include: { user: { select: { name: true, email: true } } },
      },
    },
    orderBy: { eventDate: "asc" },
  });

  return (
    <AdminEventManager
      initialEvents={events.map((e) => ({
        id: e.id,
        title: e.title,
        category: e.category,
        eventDate: e.eventDate.toISOString(),
        locationName: e.locationName,
        city: e.city,
        capacity: e.capacity,
        bookedSeats: e.bookedSeats,
        requiredTier: e.requiredTier,
        isPublished: e.isPublished,
        registrations: e.registrations.map((r) => ({
          id: r.id,
          user: r.user,
        })),
      }))}
    />
  );
}
