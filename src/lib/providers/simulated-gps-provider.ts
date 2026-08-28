import { prisma } from "@/lib/prisma";
import { businessConfig } from "@/config/business";
import type { GpsPosition, GpsProvider, GpsStatus } from "./gps-provider";

export class SimulatedGpsProvider implements GpsProvider {
  async getLatestPosition(vehicleId: string): Promise<GpsPosition | null> {
    const device = await prisma.gpsDevice.findFirst({
      where: { vehicleId },
      include: {
        positions: { orderBy: { timestamp: "desc" }, take: 1 },
      },
    });
    if (!device?.positions[0]) return null;
    const p = device.positions[0];
    return {
      latitude: p.latitude,
      longitude: p.longitude,
      speed: p.speed,
      heading: p.heading ?? undefined,
      timestamp: p.timestamp,
    };
  }

  async getVehicleHistory(
    vehicleId: string,
    start: Date,
    end: Date
  ): Promise<GpsPosition[]> {
    const device = await prisma.gpsDevice.findFirst({ where: { vehicleId } });
    if (!device) return [];
    const positions = await prisma.gpsPosition.findMany({
      where: {
        gpsDeviceId: device.id,
        timestamp: { gte: start, lte: end },
      },
      orderBy: { timestamp: "asc" },
    });
    return positions.map((p) => ({
      latitude: p.latitude,
      longitude: p.longitude,
      speed: p.speed,
      heading: p.heading ?? undefined,
      timestamp: p.timestamp,
    }));
  }

  async isOnline(vehicleId: string): Promise<boolean> {
    const device = await prisma.gpsDevice.findFirst({ where: { vehicleId } });
    return device?.status === "ONLINE";
  }

  async getCurrentStatus(vehicleId: string): Promise<GpsStatus> {
    const position = await this.getLatestPosition(vehicleId);
    const online = await this.isOnline(vehicleId);
    return { online, lastUpdate: position?.timestamp ?? null };
  }
}

export function getGpsProvider(): GpsProvider {
  if (businessConfig.simulationMode) {
    return new SimulatedGpsProvider();
  }
  return new SimulatedGpsProvider();
}
