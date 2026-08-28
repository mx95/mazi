import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { PricingService } from "@/lib/services/pricing-service";

export async function GET(request: Request) {
  try {
    await requireRole("ADMIN");
    const { searchParams } = new URL(request.url);
    const entity = searchParams.get("entity") ?? "children";

    switch (entity) {
      case "children": {
        const children = await prisma.child.findMany({
          include: {
            parent: { include: { user: true } },
            school: true,
            transportPlans: { where: { active: true } },
            journeyChildren: {
              include: { journey: true },
              orderBy: { updatedAt: "desc" },
              take: 1,
            },
          },
        });
        return apiSuccess({
          children: children.map((c) => ({
            id: c.id,
            name: `${c.firstName} ${c.lastName}`,
            parent: `${c.parent.user.firstName} ${c.parent.user.lastName}`,
            school: c.school?.name,
            activePlans: c.transportPlans.length,
            currentStatus: c.journeyChildren[0]?.status ?? "—",
            publicId: c.publicId,
          })),
        });
      }
      case "drivers": {
        const drivers = await prisma.driverProfile.findMany({
          include: {
            user: true,
            vehicleAssignment: { include: { vehicle: true } },
            routes: true,
            incidents: { where: { status: "OPEN" } },
          },
        });
        return apiSuccess({ drivers });
      }
      case "vehicles": {
        const vehicles = await prisma.vehicle.findMany({
          include: {
            gpsDevice: true,
            assignments: {
              include: { driver: { include: { user: true } } },
              take: 1,
            },
            journeys: {
              where: { status: { notIn: ["COMPLETED", "CANCELLED"] } },
              include: { children: { where: { status: "ONBOARD" } } },
            },
          },
        });
        return apiSuccess({ vehicles });
      }
      case "routes": {
        const routes = await prisma.route.findMany({
          include: {
            stops: { orderBy: { stopOrder: "asc" } },
            vehicle: true,
            driver: { include: { user: true } },
            journeys: {
              where: {
                scheduledDate: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
              },
              include: { children: true },
            },
          },
        });
        return apiSuccess({
          routes: routes.map((r) => {
            const reserved = r.journeys.reduce(
              (sum, j) => sum + j.children.length,
              0
            );
            const capacity = PricingService.calculateRouteCapacity(
              r.capacity,
              reserved
            );
            return { ...r, capacityInfo: capacity };
          }),
        });
      }
      case "journeys": {
        const journeys = await prisma.journey.findMany({
          include: {
            children: { include: { child: true } },
            vehicle: true,
            driver: { include: { user: true } },
            pickupEvents: true,
            dropoffEvents: true,
          },
          orderBy: { scheduledDate: "desc" },
          take: 50,
        });
        return apiSuccess({ journeys });
      }
      case "incidents": {
        const incidents = await prisma.incident.findMany({
          include: {
            child: true,
            driver: { include: { user: true } },
            vehicle: true,
            journey: true,
          },
          orderBy: { timestamp: "desc" },
        });
        return apiSuccess({ incidents });
      }
      case "schools": {
        const schools = await prisma.school.findMany({
          include: { _count: { select: { children: true } } },
        });
        return apiSuccess({ schools });
      }
      case "activities": {
        const activities = await prisma.activityCentre.findMany({
          include: { _count: { select: { transportPlans: true } } },
        });
        return apiSuccess({ activities });
      }
      case "parents": {
        const parents = await prisma.parentProfile.findMany({
          include: {
            user: true,
            children: true,
            subscriptions: { where: { status: "ACTIVE" } },
          },
        });
        return apiSuccess({ parents });
      }
      case "payments": {
        const payments = await prisma.payment.findMany({
          include: { parent: { include: { user: true } } },
          orderBy: { createdAt: "desc" },
        });
        const subscriptions = await prisma.subscription.findMany({
          include: { parent: { include: { user: true } } },
        });
        return apiSuccess({ payments, subscriptions });
      }
      case "notifications": {
        const notifications = await prisma.notification.findMany({
          include: { user: true },
          orderBy: { createdAt: "desc" },
          take: 50,
        });
        return apiSuccess({ notifications });
      }
      default:
        return apiError("Unknown entity");
    }
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
