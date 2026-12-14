import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { RegisteredEventsList } from "@/components/dashboard/registered-events-list";

export const dynamic = "force-dynamic";

export default async function DashboardEventsPage() {
  const user = await requireUser();
  const regs = await prisma.eventRegistration.findMany({
    where: { userId: user.id },
    include: { event: true },
    orderBy: { registeredAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#123D2C]">
        My Registered Events
      </h1>
      <RegisteredEventsList
        initial={regs.map((r) => ({
          registrationId: r.id,
          status: r.status,
          event: {
            id: r.event.id,
            title: r.event.title,
            category: r.event.category,
            eventDate: r.event.eventDate.toISOString(),
            locationName: r.event.locationName,
            city: r.event.city,
            mapUrl: r.event.mapUrl,
          },
        }))}
      />
    </div>
  );
}
