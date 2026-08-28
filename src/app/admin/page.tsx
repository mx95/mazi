"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { MetricCardSkeleton } from "@/components/ui/skeleton";
import { VehicleMap } from "@/components/map/vehicle-map";
import { useApi } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";

interface DashboardData {
  metrics: {
    activeJourneys: number;
    vehiclesOnline: number;
    childrenToday: number;
    openIncidents: number;
  };
  journeys: Array<{
    id: string;
    route: string;
    vehicle?: string;
    driver?: string;
    children: number;
    status: string;
    eta?: string;
  }>;
  vehicles: Array<{
    id: string;
    vehicleId: string;
    position?: { latitude: number; longitude: number };
    driver?: string;
    route?: string;
    childrenOnboard: number;
    journeyStatus?: string;
    gpsOnline: boolean;
  }>;
  financials: {
    activeChildren: number;
    averageSubscription: number;
    estimatedGMV: number;
    estimatedPlatformRevenue: number;
    estimatedContribution: number;
    isPlanningAssumption: boolean;
  };
}

export default function AdminDashboardPage() {
  const { data, loading } = useApi<DashboardData>("/api/admin/dashboard", {
    refreshInterval: 10000,
  });

  const metrics = [
    { label: "Active Journeys", value: data?.metrics.activeJourneys },
    { label: "Vehicles Online", value: data?.metrics.vehiclesOnline },
    { label: "Children Today", value: data?.metrics.childrenToday },
    { label: "Open Incidents", value: data?.metrics.openIncidents, alert: true },
  ];

  return (
    <AdminShell>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <MetricCardSkeleton key={i} />
            ))
          : metrics.map((m) => (
              <Card key={m.label} className="min-w-[220px]">
                <p
                  className={`text-3xl font-bold ${
                    m.alert && (m.value ?? 0) > 0 ? "text-error" : "text-text-primary"
                  }`}
                >
                  {m.value ?? "—"}
                </p>
                <p className="text-sm text-text-secondary mt-1">{m.label}</p>
              </Card>
            ))}
      </div>

      <h2 className="text-lg font-bold mb-4">Live Operations</h2>
      <VehicleMap
        markers={
          data?.vehicles
            .filter((v) => v.position)
            .map((v) => ({
              id: v.id,
              latitude: v.position!.latitude,
              longitude: v.position!.longitude,
              label: v.id,
              type: "vehicle" as const,
            })) ?? []
        }
        height={360}
        showLiveIndicator
        className="mb-8"
      />

      <h2 className="text-lg font-bold mb-4">Today&apos;s Routes</h2>
      <Card className="overflow-x-auto mb-8 p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-text-secondary">
              <th className="p-4 font-semibold">Route</th>
              <th className="p-4 font-semibold">Vehicle</th>
              <th className="p-4 font-semibold">Driver</th>
              <th className="p-4 font-semibold">Children</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">ETA</th>
            </tr>
          </thead>
          <tbody>
            {data?.journeys.map((j) => (
              <tr key={j.id} className="border-b border-border last:border-0">
                <td className="p-4 font-medium">{j.route}</td>
                <td className="p-4">{j.vehicle ?? "—"}</td>
                <td className="p-4">{j.driver ?? "—"}</td>
                <td className="p-4">{j.children}</td>
                <td className="p-4">
                  <StatusBadge status={j.status} />
                </td>
                <td className="p-4">{j.eta ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <h2 className="text-lg font-bold mb-2">
        Financial Overview
        <span className="text-sm font-normal text-muted ml-2">
          (Demo / planning figures)
        </span>
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-2xl font-bold">{data?.financials.activeChildren}</p>
          <p className="text-sm text-text-secondary">Active children</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold">
            {formatCurrency(data?.financials.estimatedGMV ?? 0, true)}
          </p>
          <p className="text-sm text-text-secondary">Est. monthly GMV</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold">
            {formatCurrency(data?.financials.estimatedPlatformRevenue ?? 0, true)}
          </p>
          <p className="text-sm text-text-secondary">Est. platform revenue</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold">
            {formatCurrency(data?.financials.estimatedContribution ?? 0, true)}
          </p>
          <p className="text-sm text-text-secondary">Est. contribution</p>
        </Card>
      </div>
    </AdminShell>
  );
}
