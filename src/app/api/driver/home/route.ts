import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { getCyprusGreeting } from "@/lib/datetime";
import { isToday } from "@/lib/datetime";

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.id },
      include: {
        routes: {
          include: {
            vehicle: true,
            stops: { orderBy: { stopOrder: "asc" } },
            journeys: {
              where: { scheduledDate: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
              include: {
                children: { include: { child: true } },
              },
            },
          },
        },
        vehicleAssignment: { include: { vehicle: true } },
      },
    });

    if (!driver) return apiError("Driver not found", 404);

    const todayJourneys = await prisma.journey.findMany({
      where: {
        driverId: driver.id,
        scheduledDate: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      },
      include: {
        route: true,
        vehicle: true,
        children: { include: { child: true } },
      },
    });

    const activeJourney = todayJourneys.find((j) =>
      !["COMPLETED", "CANCELLED", "SCHEDULED"].includes(j.status)
    ) ?? todayJourneys[0];

    const totalChildren = todayJourneys.reduce(
      (sum, j) => sum + j.children.length,
      0
    );

    return apiSuccess({
      greeting: getCyprusGreeting(),
      driverName: session.firstName,
      routesToday: todayJourneys.length,
      childrenToday: totalChildren,
      activeJourney: activeJourney
        ? {
            id: activeJourney.id,
            routeName: activeJourney.route?.name ?? `${activeJourney.originName} → ${activeJourney.destinationName}`,
            time: `${activeJourney.pickupTime} – ${activeJourney.expectedArrival}`,
            childrenCount: activeJourney.children.length,
            status: activeJourney.status,
            vehicle: activeJourney.vehicle?.vehiclePublicId,
          }
        : null,
      journeys: todayJourneys,
    });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
