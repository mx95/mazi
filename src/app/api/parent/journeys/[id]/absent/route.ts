import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { JourneyService } from "@/lib/services/journey-service";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("PARENT");
    const { id } = await params;
    const { childId } = await request.json();

    await JourneyService.parentMarkAbsent(id, childId, session.id);
    return apiSuccess({ message: "Child marked absent" });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
