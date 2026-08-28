import { prisma } from "@/lib/prisma";
import { assertTransition } from "./journey-state-machine";
import { AuditService } from "./audit-service";
import { NotificationService } from "./notification-service";
import { getTransportIdentityService } from "./transport-identity-service";

export class DropoffService {
  static async confirmDropoff(params: {
    journeyId: string;
    childId: string;
    driverId: string;
    recipientToken?: string;
    recipientName?: string;
    locationName?: string;
    latitude?: number;
    longitude?: number;
    verificationMethod?: "QR" | "NFC" | "MANUAL";
    actorUserId?: string;
  }) {
    const journey = await prisma.journey.findUnique({
      where: { id: params.journeyId },
      include: {
        children: {
          where: { childId: params.childId },
          include: {
            child: {
              include: {
                parent: { include: { user: true } },
                authorizedPeople: true,
              },
            },
          },
        },
      },
    });

    if (!journey) throw new Error("Journey not found");

    let recipientId: string | undefined;
    let recipientName = params.recipientName;

    if (params.recipientToken) {
      const identity = getTransportIdentityService();
      const verification = await identity.verifyChildIdentity(
        params.recipientToken
      );
      if (verification.valid && verification.childId === params.childId) {
        recipientName = verification.childName;
      } else {
        const authPerson = await prisma.authorizedPerson.findFirst({
          where: { publicId: params.recipientToken },
        });
        if (authPerson) {
          recipientId = authPerson.id;
          recipientName = `${authPerson.firstName} ${authPerson.lastName}`;
        }
      }
    }

    const validFromStatuses = ["ARRIVED_DESTINATION", "EN_ROUTE", "CHILD_ONBOARD"];
    if (!validFromStatuses.includes(journey.status)) {
      assertTransition(journey.status, "CHILD_HANDED_OVER");
    }

    await prisma.$transaction(async (tx) => {
      await tx.dropoffEvent.create({
        data: {
          journeyId: params.journeyId,
          childId: params.childId,
          driverId: params.driverId,
          recipientId,
          recipientName,
          locationName: params.locationName ?? journey.destinationName,
          latitude: params.latitude,
          longitude: params.longitude,
          verificationMethod: params.verificationMethod ?? "QR",
        },
      });

      await tx.journeyChild.updateMany({
        where: { journeyId: params.journeyId, childId: params.childId },
        data: { status: "DROPPED_OFF" },
      });

      const remaining = await tx.journeyChild.count({
        where: {
          journeyId: params.journeyId,
          status: { in: ["ONBOARD", "WAITING"] },
        },
      });

      if (remaining === 0) {
        await tx.journey.update({
          where: { id: params.journeyId },
          data: { status: "CHILD_HANDED_OVER" },
        });
      }

      const child = journey.children[0]?.child;
      await tx.journeyTimelineEvent.create({
        data: {
          journeyId: params.journeyId,
          title: `${child?.firstName} handed over`,
          location: params.locationName ?? journey.destinationName,
          actorName: recipientName ?? "Activity Centre",
          verificationMethod: params.verificationMethod ?? "QR",
        },
      });
    });

    const child = journey.children[0]?.child;
    if (child?.parent?.user) {
      await NotificationService.notifyParentArrival(
        child.parent.user.id,
        child.firstName,
        params.locationName ?? journey.destinationName
      );
    }

    await AuditService.log({
      actorType: "DRIVER",
      actorId: params.actorUserId,
      action: "CHILD_DROPOFF_VERIFIED",
      entityType: "Journey",
      entityId: params.journeyId,
      metadata: { childId: params.childId },
    });

    return { success: true };
  }
}
