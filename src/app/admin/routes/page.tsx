"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/ui/status-badge";

export default function AdminRoutesPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Routes"
        entity="routes"
        columns={[
          { key: "name", label: "Route" },
          {
            key: "driver",
            label: "Driver",
            render: (row) => {
              const driver = row.driver as { user: { firstName: string } } | undefined;
              return driver?.user.firstName ?? "—";
            },
          },
          {
            key: "vehicle",
            label: "Vehicle",
            render: (row) => {
              const vehicle = row.vehicle as { vehiclePublicId: string } | undefined;
              return vehicle?.vehiclePublicId ?? "—";
            },
          },
          { key: "capacity", label: "Capacity" },
          {
            key: "capacityInfo",
            label: "Utilization",
            render: (row) => {
              const info = row.capacityInfo as { utilization: number; color: string } | undefined;
              if (!info) return "—";
              const colorClass =
                info.color === "success"
                  ? "text-success"
                  : info.color === "warning"
                    ? "text-warning"
                    : "text-error";
              return <span className={`font-semibold ${colorClass}`}>{info.utilization}%</span>;
            },
          },
          {
            key: "status",
            label: "Status",
            render: (row) => <StatusBadge status={row.status as string} />,
          },
        ]}
      />
    </AdminShell>
  );
}
