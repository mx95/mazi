import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { PricingService } from "@/lib/services/pricing-service";
import { ACTIVE_JOURNEY_STATUSES } from "@/lib/services/journey-state-machine";
import { getGpsProvider } from "@/lib/providers/simulated-gps-provider";

export async function GET() {
  try {
    await requireRole("ADMIN");

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      activeJourneys,
      vehiclesOnline,
      childrenToday,
      openIncidents,
      journeys,
      vehicles,
      routes,
      subscriptions,
    ] = await Promise.all([
      prisma.journey.count({
        where: { status: { in: ACTIVE_JOURNEY_STATUSES } },
      }),
      prisma.gpsDevice.count({ where: { status: "ONLINE" } }),
      prisma.journeyChild.count({
        where: {
          journey: { scheduledDate: { gte: today, lt: tomorrow } },
          status: { notIn: ["CANCELLED", "ABSENT"] },
        },
      }),
      prisma.incident.count({
        where: { status: { in: ["OPEN", "IN_REVIEW"] } },
      }),
      prisma.journey.findMany({
        where: { scheduledDate: { gte: today, lt: tomorrow } },
        include: {
          route: true,
          vehicle: true,
          driver: { include: { user: true } },
          children: true,
        },
      }),
      prisma.vehicle.findMany({
        include: {
          gpsDevice: true,
          assignments: {
            include: { driver: { include: { user: true } } },
            take: 1,
          },
          journeys: {
            where: { status: { in: ACTIVE_JOURNEY_STATUSES } },
            include: { route: true, children: { where: { status: "ONBOARD" } } },
            take: 1,
          },
        },
      }),
      prisma.route.findMany({
        include: {
          vehicle: true,
          driver: { include: { user: true } },
          journeys: {
            where: { scheduledDate: { gte: today, lt: tomorrow } },
            include: { children: true },
          },
        },
      }),
      prisma.subscription.findMany({ where: { status: "ACTIVE" } }),
    ]);

    const gps = getGpsProvider();
    const vehiclePositions = await Promise.all(
      vehicles.map(async (v) => {
        const pos = v.id ? await gps.getLatestPosition(v.id) : null;
        const activeJourney = v.journeys[0];
        return {
          id: v.vehiclePublicId,
          vehicleId: v.id,
          registration: v.registration,
          status: v.status,
          gpsOnline: v.gpsDevice?.status === "ONLINE",
          position: pos,
          driver: v.assignments[0]?.driver?.user.firstName,
          route: activeJourney?.route?.name,
          childrenOnboard: activeJourney?.children.length ?? 0,
          journeyStatus: activeJourney?.status,
        };
      })
    );

    const activeChildren = subscriptions.length > 0 ? 142 : 0;
    const avgPrice = 299;
    const mrr = activeChildren * avgPrice;
    const breakdown = PricingService.calculateBreakdown(avgPrice, activeChildren);

    return apiSuccess({
      metrics: {
        activeJourneys,
        vehiclesOnline,
        childrenToday,
        openIncidents,
      },
      journeys: journeys.map((j) => ({
        id: j.id,
        route: j.route?.name ?? `${j.originName} → ${j.destinationName}`,
        vehicle: j.vehicle?.vehiclePublicId,
        driver: j.driver?.user.firstName,
        children: j.children.length,
        status: j.status,
        eta: j.eta ?? j.expectedArrival,
      })),
      vehicles: vehiclePositions,
      financials: {
        activeChildren,
        averageSubscription: avgPrice,
        estimatedGMV: mrr,
        estimatedPlatformRevenue: Math.round(breakdown.platformCommission * activeChildren),
        estimatedContribution: Math.round(breakdown.estimatedContribution * activeChildren),
        isPlanningAssumption: true,
      },
    });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
