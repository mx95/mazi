"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/ui/status-badge";

export default function AdminVehiclesPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Vehicles"
        entity="vehicles"
        columns={[
          { key: "vehiclePublicId", label: "Vehicle ID" },
          { key: "registration", label: "Registration" },
          { key: "make", label: "Make" },
          { key: "model", label: "Model" },
          { key: "capacity", label: "Capacity" },
          {
            key: "status",
            label: "Status",
            render: (row) => <StatusBadge status={row.status as string} />,
          },
          {
            key: "gpsDevice",
            label: "GPS",
            render: (row) => {
              const gps = row.gpsDevice as { status: string } | undefined;
              return gps ? <StatusBadge status={gps.status} /> : "—";
            },
          },
        ]}
      />
    </AdminShell>
  );
}
