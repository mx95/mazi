import { prisma } from "@/lib/prisma";
import { VehicleEventType } from "@prisma/client";
import { businessConfig } from "@/config/business";

interface RouteWaypoint {
  latitude: number;
  longitude: number;
  name: string;
}

function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function interpolate(
  from: RouteWaypoint,
  to: RouteWaypoint,
  progress: number
): { latitude: number; longitude: number } {
  return {
    latitude: from.latitude + (to.latitude - from.latitude) * progress,
    longitude: from.longitude + (to.longitude - from.longitude) * progress,
  };
}

export class GpsSimulator {
  private intervals = new Map<string, NodeJS.Timeout>();
  private progress = new Map<string, number>();

  async getRouteWaypoints(vehicleId: string): Promise<RouteWaypoint[]> {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      include: {
        routes: {
          where: { status: "IN_PROGRESS" },
          include: { stops: { orderBy: { stopOrder: "asc" } } },
          take: 1,
        },
        journeys: {
          where: {
            status: { in: ["EN_ROUTE", "CHILD_ONBOARD", "RETURN_EN_ROUTE"] },
          },
          include: {
            route: { include: { stops: { orderBy: { stopOrder: "asc" } } } },
          },
          take: 1,
        },
      },
    });

    const route = vehicle?.routes[0] ?? vehicle?.journeys[0]?.route;
    if (!route) {
      return [
        { latitude: 34.9167, longitude: 33.6333, name: "Larnaca" },
        { latitude: 34.922, longitude: 33.64, name: "Destination" },
      ];
    }

    const waypoints: RouteWaypoint[] = route.stops.map((s) => ({
      latitude: s.latitude ?? 34.9167,
      longitude: s.longitude ?? 33.6333,
      name: s.name,
    }));

    if (route.destinationLat && route.destinationLng) {
      waypoints.push({
        latitude: route.destinationLat,
        longitude: route.destinationLng,
        name: route.destinationName,
      });
    }

    return waypoints.length > 0
      ? waypoints
      : [{ latitude: 34.9167, longitude: 33.6333, name: "Larnaca" }];
  }

  async startSimulation(vehicleId: string, intervalMs = 3000) {
    if (this.intervals.has(vehicleId)) return;

    const device = await prisma.gpsDevice.findFirst({ where: { vehicleId } });
    if (!device) return;

    const waypoints = await this.getRouteWaypoints(vehicleId);
    let segmentIndex = 0;
    let segmentProgress = this.progress.get(vehicleId) ?? 0;

    const interval = setInterval(async () => {
      if (segmentIndex >= waypoints.length - 1) {
        this.stopSimulation(vehicleId);
        return;
      }

      const from = waypoints[segmentIndex];
      const to = waypoints[segmentIndex + 1];
      segmentProgress += 0.15;

      if (segmentProgress >= 1) {
        segmentProgress = 0;
        segmentIndex++;
        if (segmentIndex >= waypoints.length - 1) {
          const last = waypoints[waypoints.length - 1];
          await this.recordPosition(device.id, vehicleId, last, 0);
          await this.checkGeofences(vehicleId, last.latitude, last.longitude);
          this.stopSimulation(vehicleId);
          return;
        }
      }

      const pos = interpolate(from, to, segmentProgress);
      const speed = 30 + Math.random() * 20;
      await this.recordPosition(device.id, vehicleId, pos, speed);
      await this.checkGeofences(vehicleId, pos.latitude, pos.longitude);
      this.progress.set(vehicleId, segmentProgress);
    }, intervalMs);

    this.intervals.set(vehicleId, interval);
  }

  stopSimulation(vehicleId: string) {
    const interval = this.intervals.get(vehicleId);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(vehicleId);
    }
  }

  private async recordPosition(
    deviceId: string,
    vehicleId: string,
    pos: { latitude: number; longitude: number },
    speed: number
  ) {
    await prisma.gpsPosition.create({
      data: {
        gpsDeviceId: deviceId,
        latitude: pos.latitude,
        longitude: pos.longitude,
        speed,
        heading: Math.random() * 360,
      },
    });

    await prisma.vehicleEvent.create({
      data: {
        vehicleId,
        type: "POSITION_UPDATE",
        latitude: pos.latitude,
        longitude: pos.longitude,
      },
    });
  }

  private async checkGeofences(
    vehicleId: string,
    lat: number,
    lng: number
  ) {
    const geofences = await prisma.geofence.findMany();
    for (const fence of geofences) {
      const distance = haversineDistance(
        lat,
        lng,
        fence.latitude,
        fence.longitude
      );
      if (distance <= fence.radius) {
        const recent = await prisma.vehicleEvent.findFirst({
          where: {
            vehicleId,
            type: "GEOFENCE_ENTER",
            metadata: { contains: fence.id },
            timestamp: { gte: new Date(Date.now() - 60000) },
          },
        });
        if (!recent) {
          await prisma.vehicleEvent.create({
            data: {
              vehicleId,
              type: "GEOFENCE_ENTER",
              latitude: lat,
              longitude: lng,
              metadata: JSON.stringify({
                geofenceId: fence.id,
                name: fence.name,
              }),
            },
          });
        }
      }
    }
  }

  async moveToLocation(
    vehicleId: string,
    latitude: number,
    longitude: number
  ) {
    const device = await prisma.gpsDevice.findFirst({ where: { vehicleId } });
    if (!device) return;
    await this.recordPosition(device.id, vehicleId, { latitude, longitude }, 0);
  }
}

let simulatorInstance: GpsSimulator | null = null;

export function getGpsSimulator(): GpsSimulator {
  if (!simulatorInstance) {
    simulatorInstance = new GpsSimulator();
  }
  return simulatorInstance;
}

export async function isSimulationEnabled(): Promise<boolean> {
  return businessConfig.simulationMode;
}
