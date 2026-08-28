import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { getGpsProvider } from "@/lib/providers/simulated-gps-provider";

export async function GET(request: Request) {
  try {
    await requireRole("ADMIN", "PARENT", "DRIVER");
    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get("vehicleId");
    if (!vehicleId) return apiError("vehicleId required");

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        OR: [{ id: vehicleId }, { vehiclePublicId: vehicleId }],
      },
    });
    if (!vehicle) return apiError("Vehicle not found", 404);

    const gps = getGpsProvider();
    const position = await gps.getLatestPosition(vehicle.id);
    const status = await gps.getCurrentStatus(vehicle.id);

    return apiSuccess({ position, status });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
