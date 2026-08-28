import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseBody } from "@/lib/api-utils";
import { AuditService } from "@/lib/services/audit-service";
import { NotificationService } from "@/lib/services/notification-service";

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.id },
    });
    if (!driver) return apiError("Driver not found", 404);

    const incidents = await prisma.incident.findMany({
      where: { driverId: driver.id },
      include: {
        child: true,
        journey: true,
        vehicle: true,
      },
      orderBy: { timestamp: "desc" },
    });

    return apiSuccess({ incidents });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole("DRIVER");
    const body = await parseBody<{
      type: string;
      severity?: string;
      description?: string;
      journeyId?: string;
      childId?: string;
      location?: string;
    }>(request);

    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.id },
      include: { vehicleAssignment: true },
    });
    if (!driver) return apiError("Driver not found", 404);

    const incident = await prisma.incident.create({
      data: {
        type: body.type as never,
        severity: (body.severity as never) ?? "MEDIUM",
        description: body.description,
        journeyId: body.journeyId,
        childId: body.childId,
        driverId: driver.id,
        vehicleId: driver.vehicleAssignment?.vehicleId,
        location: body.location,
      },
    });

    await AuditService.log({
      actorType: "DRIVER",
      actorId: session.id,
      action: "INCIDENT_CREATED",
      entityType: "Incident",
      entityId: incident.id,
    });

    if (body.childId) {
      const child = await prisma.child.findUnique({
        where: { id: body.childId },
        include: { parent: { include: { user: true } } },
      });
      if (child?.parent?.user) {
        await NotificationService.create({
          userId: child.parent.user.id,
          title: "Incident reported",
          message: `An incident was reported regarding ${child.firstName}.`,
        });
      }
    }

    return apiSuccess({ incident });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
