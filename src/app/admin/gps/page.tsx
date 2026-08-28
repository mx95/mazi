"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { useApi } from "@/hooks/use-api";
import { VehicleMap } from "@/components/map/vehicle-map";

export default function AdminGpsPage() {
  const { data } = useApi<{
    vehicles: Array<{
      vehicle: {
        vehiclePublicId: string;
        registration: string;
        make: string;
        model: string;
      };
      position: { latitude: number; longitude: number; speed: number; timestamp: string } | null;
      status: { online: boolean; lastUpdate: string | null };
    }>;
  }>("/api/admin/gps", { refreshInterval: 5000 });

  return (
    <AdminShell>
      <h1 className="text-2xl font-bold mb-6">GPS Tracking</h1>
      <VehicleMap
        markers={
          data?.vehicles
            .filter((v) => v.position)
            .map((v) => ({
              id: v.vehicle.vehiclePublicId,
              latitude: v.position!.latitude,
              longitude: v.position!.longitude,
              label: v.vehicle.vehiclePublicId,
              type: "vehicle" as const,
            })) ?? []
        }
        height={400}
        showLiveIndicator
        className="mb-6"
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data?.vehicles.map((v) => (
          <Card key={v.vehicle.vehiclePublicId}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold">Vehicle {v.vehicle.vehiclePublicId}</h3>
                <p className="text-sm text-text-secondary">
                  {v.vehicle.make} {v.vehicle.model} · {v.vehicle.registration}
                </p>
              </div>
              <StatusBadge status={v.status.online ? "ONLINE" : "OFFLINE"} />
            </div>
            {v.position && (
              <p className="text-xs text-text-secondary mt-2">
                Speed: {Math.round(v.position.speed)} km/h · Last update:{" "}
                {new Date(v.position.timestamp).toLocaleTimeString("en-CY")}
              </p>
            )}
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
