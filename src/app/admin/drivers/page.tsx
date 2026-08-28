"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/ui/status-badge";

export default function AdminDriversPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Drivers"
        entity="drivers"
        columns={[
          {
            key: "user",
            label: "Name",
            render: (row) => {
              const user = row.user as { firstName: string; lastName: string };
              return `${user.firstName} ${user.lastName}`;
            },
          },
          { key: "driverPublicId", label: "Driver ID" },
          {
            key: "status",
            label: "Status",
            render: (row) => <StatusBadge status={row.status as string} />,
          },
          {
            key: "vehicleAssignment",
            label: "Vehicle",
            render: (row) => {
              const va = row.vehicleAssignment as
                | { vehicle: { vehiclePublicId: string } }
                | undefined;
              return va?.vehicle.vehiclePublicId ?? "—";
            },
          },
        ]}
      />
    </AdminShell>
  );
}
