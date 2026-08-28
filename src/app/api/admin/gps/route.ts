import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";
import { getGpsProvider } from "@/lib/providers/simulated-gps-provider";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const vehicles = await prisma.vehicle.findMany({
      include: { gpsDevice: true },
    });

    const gps = getGpsProvider();
    const data = await Promise.all(
      vehicles.map(async (v) => ({
        vehicle: v,
        position: await gps.getLatestPosition(v.id),
        status: await gps.getCurrentStatus(v.id),
      }))
    );

    return apiSuccess({ vehicles: data });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
