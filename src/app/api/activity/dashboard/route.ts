import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { AuditService } from "@/lib/services/audit-service";

export async function GET() {
  try {
    const session = await requireRole("ACTIVITY_CENTRE");
    const profile = await prisma.activityCentreProfile.findUnique({
      where: { userId: session.id },
      include: { activityCentre: true },
    });
    if (!profile) return apiError("Profile not found", 404);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const journeys = await prisma.journey.findMany({
      where: {
        destinationName: profile.activityCentre.name,
        scheduledDate: { gte: today, lt: tomorrow },
      },
      include: {
        children: {
          include: {
            child: true,
            journey: true,
          },
        },
        driver: { include: { user: true } },
        dropoffEvents: true,
      },
      orderBy: { expectedArrival: "asc" },
    });

    const arrivals = journeys.flatMap((j) =>
      j.children.map((jc) => {
        const dropoff = j.dropoffEvents.find((d) => d.childId === jc.childId);
        return {
          id: jc.id,
          journeyId: j.id,
          childId: jc.childId,
          childName: `${jc.child.firstName} ${jc.child.lastName.charAt(0)}.`,
          expectedTime: j.expectedArrival,
          status: dropoff
            ? "ARRIVED"
            : jc.status === "ONBOARD" || jc.status === "DROPPED_OFF"
              ? "EN_ROUTE"
              : "EXPECTED",
          arrivedAt: dropoff?.timestamp,
          driverName: j.driver?.user.firstName,
        };
      })
    );

    return apiSuccess({
      centre: profile.activityCentre,
      expectedArrivals: arrivals.length,
      arrivals,
    });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole("ACTIVITY_CENTRE");
    const { journeyId, childId } = await request.json();

    const profile = await prisma.activityCentreProfile.findUnique({
      where: { userId: session.id },
    });
    if (!profile) return apiError("Profile not found", 404);

    const journeyChild = await prisma.journeyChild.findFirst({
      where: { journeyId, childId },
      include: {
        child: true,
        journey: { include: { driver: true } },
      },
    });
    if (!journeyChild) return apiError("Child not found on journey", 404);

    await prisma.journeyTimelineEvent.create({
      data: {
        journeyId,
        title: `${journeyChild.child.firstName} received`,
        location: profile.activityCentreId,
        actorName: "Activity Centre",
        verificationMethod: "QR",
      },
    });

    await AuditService.log({
      actorType: "USER",
      actorId: session.id,
      action: "CHILD_HANDOVER_CONFIRMED",
      entityType: "JourneyChild",
      entityId: journeyChild.id,
    });

    return apiSuccess({ confirmed: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
