import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { getGpsProvider } from "@/lib/providers/simulated-gps-provider";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("PARENT");
    const { id } = await params;

    const parent = await prisma.parentProfile.findUnique({
      where: { userId: session.id },
    });
    if (!parent) return apiError("Parent not found", 404);

    const journey = await prisma.journey.findFirst({
      where: {
        id,
        children: { some: { child: { parentId: parent.id } } },
      },
      include: {
        children: {
          include: { child: true },
        },
        vehicle: { include: { gpsDevice: true } },
        driver: { include: { user: true } },
        route: { include: { stops: { orderBy: { stopOrder: "asc" } } } },
        timelineEvents: { orderBy: { timestamp: "asc" } },
        pickupEvents: { orderBy: { timestamp: "asc" } },
        dropoffEvents: { orderBy: { timestamp: "asc" } },
      },
    });

    if (!journey) return apiError("Journey not found", 404);

    let gpsPosition = null;
    let gpsStatus = null;
    if (journey.vehicleId) {
      const gps = getGpsProvider();
      gpsPosition = await gps.getLatestPosition(journey.vehicleId);
      gpsStatus = await gps.getCurrentStatus(journey.vehicleId);
    }

    const child = journey.children[0]?.child;

    return apiSuccess({
      journey: {
        id: journey.id,
        status: journey.status,
        origin: journey.originName,
        destination: journey.destinationName,
        pickupTime: journey.pickupTime,
        expectedArrival: journey.expectedArrival,
        eta: journey.eta ?? journey.expectedArrival,
        scheduledDate: journey.scheduledDate,
        child: child
          ? { id: child.id, name: `${child.firstName} ${child.lastName}` }
          : null,
        vehicle: journey.vehicle
          ? {
              id: journey.vehicle.vehiclePublicId,
              make: journey.vehicle.make,
              model: journey.vehicle.model,
            }
          : null,
        driver: journey.driver
          ? {
              firstName: journey.driver.user.firstName,
              publicId: journey.driver.driverPublicId,
            }
          : null,
        timeline: journey.timelineEvents,
        stops: journey.route?.stops ?? [],
      },
      gps: {
        position: gpsPosition,
        status: gpsStatus,
      },
    });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
