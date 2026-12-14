import { prisma } from "@/lib/db";
import { AdminContentManager } from "@/components/admin/content-manager";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const contents = await prisma.siteContent.findMany({
    orderBy: { section: "asc" },
  });

  return <AdminContentManager initial={contents} />;
}
