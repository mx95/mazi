import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";

export async function GET() {
  try {
    const schools = await prisma.school.findMany();
    const activities = await prisma.activityCentre.findMany();
    return apiSuccess({ schools, activities });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
