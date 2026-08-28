import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { PickupService } from "@/lib/services/pickup-service";
import { DropoffService } from "@/lib/services/dropoff-service";
import { JourneyService } from "@/lib/services/journey-service";
import { getGpsProvider } from "@/lib/providers/simulated-gps-provider";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("DRIVER");
    const { id } = await params;

    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.id },
    });
    if (!driver) return apiError("Driver not found", 404);

    const journey = await prisma.journey.findFirst({
      where: { id, driverId: driver.id },
      include: {
        route: { include: { stops: { orderBy: { stopOrder: "asc" } } } },
        vehicle: { include: { gpsDevice: true } },
        driver: { include: { user: true } },
        children: { include: { child: true } },
        timelineEvents: { orderBy: { timestamp: "asc" } },
      },
    });

    if (!journey) return apiError("Journey not found", 404);

    let gpsPosition = null;
    if (journey.vehicleId) {
      const gps = getGpsProvider();
      gpsPosition = await gps.getLatestPosition(journey.vehicleId);
    }

    return apiSuccess({ journey, gpsPosition });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("DRIVER");
    const { id } = await params;
    const body = await request.json();
    const { action } = body;

    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.id },
      include: { vehicleAssignment: true },
    });
    if (!driver) return apiError("Driver not found", 404);

    switch (action) {
      case "arrive":
        await JourneyService.driverArrive(id, session.id);
        break;
      case "start":
        await JourneyService.startRoute(id, session.id);
        break;
      case "arrive_destination":
        await JourneyService.arriveDestination(id, session.id);
        break;
      case "complete":
        await JourneyService.completeJourney(id, session.id);
        break;
      case "validate_pickup": {
        const result = await PickupService.validatePickup(
          body.qrToken,
          driver.id,
          id
        );
        return apiSuccess(result);
      }
      case "confirm_pickup":
        await PickupService.confirmPickup({
          journeyId: id,
          childId: body.childId,
          driverId: driver.id,
          vehicleId: driver.vehicleAssignment?.vehicleId,
          locationName: body.locationName,
          verificationMethod: body.verificationMethod ?? "QR",
          actorUserId: session.id,
        });
        break;
      case "confirm_dropoff":
        await DropoffService.confirmDropoff({
          journeyId: id,
          childId: body.childId,
          driverId: driver.id,
          recipientToken: body.recipientToken,
          locationName: body.locationName,
          verificationMethod: body.verificationMethod ?? "QR",
          actorUserId: session.id,
        });
        break;
      case "child_absent":
        await JourneyService.markChildAbsent(
          id,
          body.childId,
          body.reason ?? "Child not present",
          session.id
        );
        break;
      default:
        return apiError("Unknown action");
    }

    return apiSuccess({ success: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
