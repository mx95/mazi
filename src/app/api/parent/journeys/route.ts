import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { isToday } from "@/lib/datetime";

export async function GET(request: Request) {
  try {
    const session = await requireRole("PARENT");
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") ?? "all";

    const parent = await prisma.parentProfile.findUnique({
      where: { userId: session.id },
    });
    if (!parent) return apiError("Parent not found", 404);

    const children = await prisma.child.findMany({
      where: { parentId: parent.id },
      select: { id: true },
    });
    const childIds = children.map((c) => c.id);

    const journeys = await prisma.journey.findMany({
      where: {
        children: { some: { childId: { in: childIds } } },
      },
      include: {
        children: {
          where: { childId: { in: childIds } },
          include: { child: true },
        },
        vehicle: true,
        driver: { include: { user: true } },
        route: true,
      },
      orderBy: { scheduledDate: "desc" },
    });

    const mapped = journeys.map((j) => ({
      id: j.id,
      date: j.scheduledDate,
      pickupTime: j.pickupTime,
      expectedArrival: j.expectedArrival,
      status: j.status,
      origin: j.originName,
      destination: j.destinationName,
      route: `${j.originName} → ${j.destinationName}`,
      children: j.children.map((jc) => `${jc.child.firstName} ${jc.child.lastName.charAt(0)}.`),
      driver: j.driver?.user.firstName,
      vehicle: j.vehicle?.vehiclePublicId,
      isToday: isToday(j.scheduledDate),
    }));

    let filtered = mapped;
    if (filter === "today") filtered = mapped.filter((j) => j.isToday);
    else if (filter === "upcoming")
      filtered = mapped.filter(
        (j) => j.date >= new Date() && !["COMPLETED", "CANCELLED"].includes(j.status)
      );
    else if (filter === "past")
      filtered = mapped.filter((j) =>
        ["COMPLETED", "CANCELLED", "NO_SHOW"].includes(j.status)
      );

    return apiSuccess({ journeys: filtered });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
