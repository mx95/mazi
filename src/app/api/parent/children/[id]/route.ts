import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";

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

    const child = await prisma.child.findFirst({
      where: { id, parentId: parent.id },
      include: {
        school: true,
        authorizedPeople: true,
        transportPlans: { where: { active: true }, include: { route: true, activityCentre: true } },
        journeyChildren: {
          include: {
            journey: {
              include: { vehicle: true, driver: { include: { user: true } } },
            },
          },
          orderBy: { journey: { scheduledDate: "desc" } },
          take: 5,
        },
      },
    });

    if (!child) return apiError("Child not found", 404);
    return apiSuccess({ child });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
