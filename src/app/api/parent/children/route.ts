import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseBody } from "@/lib/api-utils";
import { generatePublicId } from "@/lib/utils";

export async function GET() {
  try {
    const session = await requireRole("PARENT");
    const parent = await prisma.parentProfile.findUnique({
      where: { userId: session.id },
      include: {
        children: {
          include: {
            school: true,
            transportPlans: { where: { active: true } },
          },
        },
      },
    });
    if (!parent) return apiError("Parent not found", 404);
    return apiSuccess({ children: parent.children });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole("PARENT");
    const body = await parseBody<{
      firstName: string;
      lastName: string;
      dateOfBirth: string;
      schoolId?: string;
      emergencyContact?: string;
    }>(request);

    const parent = await prisma.parentProfile.findUnique({
      where: { userId: session.id },
    });
    if (!parent) return apiError("Parent not found", 404);

    const child = await prisma.child.create({
      data: {
        publicId: generatePublicId("RK-CHILD"),
        nfcIdentifier: generatePublicId("RK-NFC"),
        parentId: parent.id,
        firstName: body.firstName,
        lastName: body.lastName,
        dateOfBirth: new Date(body.dateOfBirth),
        schoolId: body.schoolId,
        emergencyContact: body.emergencyContact,
      },
      include: { school: true },
    });

    return apiSuccess({ child });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
