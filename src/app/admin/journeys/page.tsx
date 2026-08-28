"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCyprusDate } from "@/lib/datetime";

export default function AdminJourneysPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Journeys"
        entity="journeys"
        columns={[
          {
            key: "scheduledDate",
            label: "Date",
            render: (row) => formatCyprusDate(row.scheduledDate as string),
          },
          {
            key: "route",
            label: "Route",
            render: (row) => `${row.originName} → ${row.destinationName}`,
          },
          {
            key: "driver",
            label: "Driver",
            render: (row) => {
              const driver = row.driver as { user: { firstName: string } } | undefined;
              return driver?.user.firstName ?? "—";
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
