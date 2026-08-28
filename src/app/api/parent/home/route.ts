import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { ACTIVE_JOURNEY_STATUSES } from "@/lib/services/journey-state-machine";
import { getCyprusGreeting } from "@/lib/datetime";
import { isToday } from "@/lib/datetime";

export async function GET() {
  try {
    const session = await requireRole("PARENT");
    const parent = await prisma.parentProfile.findUnique({
      where: { userId: session.id },
      include: {
        user: true,
        children: {
          include: {
            school: true,
            journeyChildren: {
              include: {
                journey: {
                  include: {
                    vehicle: true,
                    driver: { include: { user: true } },
                    route: true,
                    timelineEvents: { orderBy: { timestamp: "asc" } },
                  },
                },
              },
            },
          },
        },
        subscriptions: { where: { status: "ACTIVE" }, take: 1 },
      },
    });

    if (!parent) return apiError("Parent profile not found", 404);

    const unreadNotifications = await prisma.notification.count({
      where: { userId: session.id, read: false },
    });

    const todayJourneys = parent.children.flatMap((child) =>
      child.journeyChildren
        .filter((jc) => isToday(jc.journey.scheduledDate))
        .map((jc) => ({
          id: jc.journey.id,
          childId: child.id,
          childName: child.firstName,
          route: `${jc.journey.originName} → ${jc.journey.destinationName}`,
          status: jc.journey.status,
          childStatus: jc.status,
          vehicleId: jc.journey.vehicle?.vehiclePublicId,
          driverName: jc.journey.driver?.user.firstName,
          eta: jc.journey.eta ?? jc.journey.expectedArrival,
          isActive: ACTIVE_JOURNEY_STATUSES.includes(jc.journey.status),
        }))
    );

    const activeJourneys = todayJourneys.filter((j) => j.isActive);
    const nextJourney = todayJourneys.find((j) => j.status === "SCHEDULED");

    return apiSuccess({
      greeting: getCyprusGreeting(),
      parentName: session.firstName,
      activeJourneys,
      nextJourney,
      unreadNotifications,
      subscription: parent.subscriptions[0] ?? null,
    });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
