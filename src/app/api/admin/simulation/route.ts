import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseBody } from "@/lib/api-utils";
import { JourneyService } from "@/lib/services/journey-service";
import { PickupService } from "@/lib/services/pickup-service";
import { DropoffService } from "@/lib/services/dropoff-service";
import { getGpsSimulator } from "@/lib/services/gps-simulator";

export async function POST(request: Request) {
  try {
    await requireRole("ADMIN");
    const body = await parseBody<{
      action: string;
      journeyId: string;
      childId?: string;
      qrToken?: string;
    }>(request);

    const journey = await prisma.journey.findUnique({
      where: { id: body.journeyId },
      include: { driver: true, vehicle: true },
    });
    if (!journey) return apiError("Journey not found", 404);

    const simulator = getGpsSimulator();

    switch (body.action) {
      case "driver_arrives":
        await JourneyService.driverArrive(body.journeyId);
        if (journey.status === "SCHEDULED") {
          await prisma.journey.update({
            where: { id: body.journeyId },
            data: { status: "DRIVER_ASSIGNED" },
          });
        }
        await JourneyService.driverArrive(body.journeyId);
        break;
      case "scan_child": {
        if (!body.qrToken || !journey.driverId) {
          return apiError("QR token and driver required");
        }
        const validation = await PickupService.validatePickup(
          body.qrToken,
          journey.driverId,
          body.journeyId
        );
        if (!validation.authorized || !validation.child) {
          return apiSuccess({ validation });
        }
        await PickupService.confirmPickup({
          journeyId: body.journeyId,
          childId: validation.child.id,
          driverId: journey.driverId,
          vehicleId: journey.vehicleId ?? undefined,
          locationName: journey.originName,
          verificationMethod: "QR",
        });
        break;
      }
      case "start_route":
        await JourneyService.startRoute(body.journeyId);
        break;
      case "move_vehicle":
        if (journey.vehicleId) {
          await simulator.startSimulation(journey.vehicleId);
        }
        break;
      case "arrive_destination":
        await JourneyService.arriveDestination(body.journeyId);
        break;
      case "complete_dropoff":
        if (!body.childId || !journey.driverId) {
          return apiError("Child ID required");
        }
        await DropoffService.confirmDropoff({
          journeyId: body.journeyId,
          childId: body.childId,
          driverId: journey.driverId,
          locationName: journey.destinationName,
          verificationMethod: "QR",
        });
        break;
      case "complete_journey":
        await JourneyService.completeJourney(body.journeyId);
        break;
      case "create_incident":
        await prisma.incident.create({
          data: {
            journeyId: body.journeyId,
            childId: body.childId,
            driverId: journey.driverId,
            vehicleId: journey.vehicleId,
            type: "OTHER",
            severity: "LOW",
            description: "Demo incident created via simulation",
            location: "Larnaca",
          },
        });
        break;
      default:
        return apiError("Unknown action");
    }

    const updated = await prisma.journey.findUnique({
      where: { id: body.journeyId },
      include: {
        children: { include: { child: true } },
        timelineEvents: { orderBy: { timestamp: "desc" }, take: 5 },
      },
    });

    return apiSuccess({ journey: updated });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}

export async function GET() {
  try {
    await requireRole("ADMIN");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const demoJourney = await prisma.journey.findFirst({
      where: {
        scheduledDate: { gte: today },
        route: { name: { contains: "Football Academy" } },
      },
      include: {
        children: { include: { child: true } },
        driver: { include: { user: true } },
        vehicle: true,
      },
      orderBy: { scheduledDate: "asc" },
    });

    return apiSuccess({ demoJourney });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
