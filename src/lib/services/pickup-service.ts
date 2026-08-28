import { prisma } from "@/lib/prisma";
import { formatInTimeZone } from "date-fns-tz";
import { brand } from "@/config/brand";
import { getTransportIdentityService } from "./transport-identity-service";
import { AuditService } from "./audit-service";
import { NotificationService } from "./notification-service";

export interface PickupValidationResult {
  authorized: boolean;
  child?: {
    id: string;
    publicId: string;
    firstName: string;
    lastName: string;
  };
  journey?: {
    id: string;
    status: string;
    originName: string;
    destinationName: string;
  };
  errors: string[];
}

export class PickupService {
  static async validatePickup(
    qrToken: string,
    driverId: string,
    journeyId: string
  ): Promise<PickupValidationResult> {
    const errors: string[] = [];
    const identity = getTransportIdentityService();
    const verification = await identity.verifyChildIdentity(qrToken);

    if (!verification.valid || !verification.childId) {
      return {
        authorized: false,
        errors: [verification.error ?? "Invalid QR code"],
      };
    }

    const child = await prisma.child.findUnique({
      where: { id: verification.childId },
    });
    if (!child) {
      return { authorized: false, errors: ["Child not found"] };
    }

    const journey = await prisma.journey.findUnique({
      where: { id: journeyId },
      include: {
        children: { where: { childId: child.id } },
        driver: true,
        vehicle: true,
        route: true,
      },
    });

    if (!journey) {
      return { authorized: false, errors: ["Journey not found"] };
    }

    if (journey.driverId !== driverId) {
      errors.push("Driver is not assigned to this journey");
    }

    if (!journey.children.length) {
      errors.push("Child is not assigned to this journey");
    }

    const journeyChild = journey.children[0];
    if (journeyChild?.status === "ABSENT" || journeyChild?.status === "CANCELLED") {
      errors.push("Child is marked absent or cancelled");
    }

    const today = formatInTimeZone(new Date(), brand.timezone, "yyyy-MM-dd");
    const journeyDate = formatInTimeZone(
      journey.scheduledDate,
      brand.timezone,
      "yyyy-MM-dd"
    );
    if (today !== journeyDate) {
      errors.push("Child is not scheduled today");
    }

    const validStatuses = [
      "DRIVER_ARRIVED",
      "PICKUP_PENDING",
      "DRIVER_ASSIGNED",
    ];
    if (!validStatuses.includes(journey.status)) {
      errors.push("Journey is not in pickup state");
    }

    if (errors.length > 0) {
      return {
        authorized: false,
        child: {
          id: child.id,
          publicId: child.publicId,
          firstName: child.firstName,
          lastName: child.lastName,
        },
        errors,
      };
    }

    return {
      authorized: true,
      child: {
        id: child.id,
        publicId: child.publicId,
        firstName: child.firstName,
        lastName: child.lastName,
      },
      journey: {
        id: journey.id,
        status: journey.status,
        originName: journey.originName,
        destinationName: journey.destinationName,
      },
      errors: [],
    };
  }

  static async confirmPickup(params: {
    journeyId: string;
    childId: string;
    driverId: string;
    vehicleId?: string;
    locationName?: string;
    latitude?: number;
    longitude?: number;
    verificationMethod?: "QR" | "NFC" | "MANUAL";
    actorUserId?: string;
  }) {
    const journey = await prisma.journey.findUnique({
      where: { id: params.journeyId },
      include: {
        children: { where: { childId: params.childId }, include: { child: { include: { parent: { include: { user: true } } } } } },
      },
    });

    if (!journey) throw new Error("Journey not found");

    const pickupAllowedStatuses = [
      "DRIVER_ASSIGNED",
      "DRIVER_ARRIVED",
      "PICKUP_PENDING",
      "CHILD_ONBOARD",
    ];
    if (!pickupAllowedStatuses.includes(journey.status)) {
      throw new Error(`Cannot confirm pickup in status: ${journey.status}`);
    }

    await prisma.$transaction(async (tx) => {
      await tx.pickupEvent.create({
        data: {
          journeyId: params.journeyId,
          childId: params.childId,
          driverId: params.driverId,
          vehicleId: params.vehicleId,
          locationName: params.locationName,
          latitude: params.latitude,
          longitude: params.longitude,
          verificationMethod: params.verificationMethod ?? "QR",
        },
      });

      await tx.journeyChild.updateMany({
        where: { journeyId: params.journeyId, childId: params.childId },
        data: { status: "ONBOARD" },
      });

      const onboardCount = await tx.journeyChild.count({
        where: { journeyId: params.journeyId, status: "ONBOARD" },
      });
      const waitingCount = await tx.journeyChild.count({
        where: {
          journeyId: params.journeyId,
          status: { in: ["WAITING"] },
        },
      });

      if (waitingCount === 0 && onboardCount > 0) {
        await tx.journey.update({
          where: { id: params.journeyId },
          data: { status: "CHILD_ONBOARD" },
        });
      } else if (
        ["DRIVER_ARRIVED", "DRIVER_ASSIGNED", "SCHEDULED"].includes(journey.status)
      ) {
        await tx.journey.update({
          where: { id: params.journeyId },
          data: { status: "PICKUP_PENDING" },
        });
      }

      await tx.journeyTimelineEvent.create({
        data: {
          journeyId: params.journeyId,
          title: `${journey.children[0]?.child.firstName} picked up`,
          location: params.locationName,
          actorName: "Driver",
          verificationMethod: params.verificationMethod ?? "QR",
        },
      });
    });

    const child = journey.children[0]?.child;
    if (child?.parent?.user) {
      await NotificationService.notifyParentOfPickup(
        child.parent.user.id,
        child.firstName,
        params.locationName ?? journey.originName
      );
    }

    await AuditService.log({
      actorType: "DRIVER",
      actorId: params.actorUserId,
      action: "CHILD_PICKUP_VERIFIED",
      entityType: "Journey",
      entityId: params.journeyId,
      metadata: { childId: params.childId },
    });

    return { success: true };
  }
}
