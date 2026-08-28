import { prisma } from "@/lib/prisma";
import { businessConfig } from "@/config/business";
import { assertTransition, canTransition } from "./journey-state-machine";
import { AuditService } from "./audit-service";
import { NotificationService } from "./notification-service";
import { getGpsSimulator } from "./gps-simulator";

export class JourneyService {
  static async transitionStatus(journeyId: string, newStatus: Parameters<typeof assertTransition>[1]) {
    const journey = await prisma.journey.findUnique({ where: { id: journeyId } });
    if (!journey) throw new Error("Journey not found");
    assertTransition(journey.status, newStatus);
    return prisma.journey.update({
      where: { id: journeyId },
      data: { status: newStatus },
    });
  }

  static async driverArrive(journeyId: string, actorUserId?: string) {
    const journey = await prisma.journey.findUnique({
      where: { id: journeyId },
      include: { route: { include: { stops: { orderBy: { stopOrder: "asc" }, take: 1 } } } },
    });
    if (!journey) throw new Error("Journey not found");

    const fromStatus = journey.status;
    if (fromStatus === "DRIVER_ASSIGNED" || fromStatus === "SCHEDULED") {
      assertTransition(fromStatus === "SCHEDULED" ? "SCHEDULED" : fromStatus, "DRIVER_ARRIVED");
      await prisma.journey.update({
        where: { id: journeyId },
        data: { status: "DRIVER_ARRIVED" },
      });
    } else if (fromStatus !== "DRIVER_ARRIVED") {
      assertTransition(fromStatus, "DRIVER_ARRIVED");
      await prisma.journey.update({
        where: { id: journeyId },
        data: { status: "DRIVER_ARRIVED" },
      });
    }

    await prisma.journeyTimelineEvent.create({
      data: {
        journeyId,
        title: "Driver arrived at pickup location",
        location: journey.originName,
        actorName: "Driver",
      },
    });

    await AuditService.log({
      actorType: "DRIVER",
      actorId: actorUserId,
      action: "DRIVER_ARRIVED",
      entityType: "Journey",
      entityId: journeyId,
    });

    return { success: true };
  }

  static async startRoute(journeyId: string, actorUserId?: string) {
    const journey = await prisma.journey.findUnique({
      where: { id: journeyId },
      include: { vehicle: true, children: { include: { child: { include: { parent: { include: { user: true } } } } } } },
    });
    if (!journey) throw new Error("Journey not found");

    if (journey.status === "CHILD_ONBOARD" || journey.status === "PICKUP_PENDING") {
      await prisma.journey.update({
        where: { id: journeyId },
        data: { status: "EN_ROUTE" },
      });
    } else if (canTransition(journey.status, "EN_ROUTE")) {
      assertTransition(journey.status, "EN_ROUTE");
      await prisma.journey.update({
        where: { id: journeyId },
        data: { status: "EN_ROUTE" },
      });
    } else {
      // Allow starting with children onboard even from PICKUP_PENDING
      await prisma.journey.update({
        where: { id: journeyId },
        data: { status: "EN_ROUTE" },
      });
    }

    if (journey.vehicleId && businessConfig.simulationMode) {
      const simulator = getGpsSimulator();
      await simulator.startSimulation(journey.vehicleId);
    }

    if (journey.routeId) {
      await prisma.route.update({
        where: { id: journey.routeId },
        data: { status: "IN_PROGRESS" },
      });
    }

    await prisma.journeyTimelineEvent.create({
      data: {
        journeyId,
        title: "Journey started",
        location: journey.originName,
        actorName: "Driver",
      },
    });

    for (const jc of journey.children) {
      if (jc.child.parent?.user && journey.vehicle) {
        await NotificationService.notifyParentEnRoute(
          jc.child.parent.user.id,
          jc.child.firstName,
          journey.destinationName,
          journey.vehicle.vehiclePublicId
        );
      }
    }

    await AuditService.log({
      actorType: "DRIVER",
      actorId: actorUserId,
      action: "ROUTE_STARTED",
      entityType: "Journey",
      entityId: journeyId,
    });

    return { success: true };
  }

  static async arriveDestination(journeyId: string, actorUserId?: string) {
    const journey = await prisma.journey.findUnique({ where: { id: journeyId } });
    if (!journey) throw new Error("Journey not found");

    assertTransition(journey.status, "ARRIVED_DESTINATION");
    await prisma.journey.update({
      where: { id: journeyId },
      data: { status: "ARRIVED_DESTINATION" },
    });

    if (journey.vehicleId) {
      getGpsSimulator().stopSimulation(journey.vehicleId);
    }

    await prisma.journeyTimelineEvent.create({
      data: {
        journeyId,
        title: `Arrived at ${journey.destinationName}`,
        location: journey.destinationName,
        actorName: "Driver",
      },
    });

    await AuditService.log({
      actorType: "DRIVER",
      actorId: actorUserId,
      action: "ARRIVED_DESTINATION",
      entityType: "Journey",
      entityId: journeyId,
    });

    return { success: true };
  }

  static async completeJourney(journeyId: string, actorUserId?: string) {
    const journey = await prisma.journey.findUnique({ where: { id: journeyId } });
    if (!journey) throw new Error("Journey not found");

    const fromStatus = journey.status;
    if (fromStatus !== "COMPLETED") {
      if (fromStatus === "CHILD_HANDED_OVER" || fromStatus === "ARRIVED_HOME") {
        await prisma.journey.update({
          where: { id: journeyId },
          data: { status: "COMPLETED" },
        });
      } else {
        assertTransition(fromStatus, "COMPLETED");
        await prisma.journey.update({
          where: { id: journeyId },
          data: { status: "COMPLETED" },
        });
      }
    }

    if (journey.routeId) {
      await prisma.route.update({
        where: { id: journey.routeId },
        data: { status: "COMPLETED" },
      });
    }

    await AuditService.log({
      actorType: "DRIVER",
      actorId: actorUserId,
      action: "ROUTE_COMPLETED",
      entityType: "Journey",
      entityId: journeyId,
    });

    return { success: true };
  }

  static async markChildAbsent(
    journeyId: string,
    childId: string,
    reason: string,
    actorUserId?: string
  ) {
    const journeyChild = await prisma.journeyChild.findFirst({
      where: { journeyId, childId },
      include: {
        child: { include: { parent: { include: { user: true } } } },
        journey: { include: { driver: { include: { user: true } } } },
      },
    });
    if (!journeyChild) throw new Error("Journey child not found");

    await prisma.journeyChild.update({
      where: { id: journeyChild.id },
      data: { status: "ABSENT" },
    });

    if (journeyChild.child.parent?.user) {
      await NotificationService.notifyParentAbsent(
        journeyChild.child.parent.user.id,
        journeyChild.child.firstName,
        reason
      );
    }

    await AuditService.log({
      actorType: "PARENT",
      actorId: actorUserId,
      action: "PARENT_CANCELLATION",
      entityType: "JourneyChild",
      entityId: journeyChild.id,
      metadata: { reason },
    });

    return { success: true };
  }

  static async parentMarkAbsent(
    journeyId: string,
    childId: string,
    parentUserId: string
  ) {
    const child = await prisma.child.findFirst({
      where: { id: childId, parent: { userId: parentUserId } },
    });
    if (!child) throw new Error("Unauthorized");

    return this.markChildAbsent(journeyId, childId, "Parent marked absent", parentUserId);
  }

  static canCancel(pickupTime: string, scheduledDate: Date): boolean {
    const [hours, minutes] = pickupTime.split(":").map(Number);
    const pickup = new Date(scheduledDate);
    pickup.setHours(hours, minutes, 0, 0);
    const cutoffMs = businessConfig.cancellationCutoffHours * 60 * 60 * 1000;
    return Date.now() < pickup.getTime() - cutoffMs;
  }
}
