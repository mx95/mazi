"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/ui/status-badge";

export default function AdminIncidentsPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Incidents"
        entity="incidents"
        columns={[
          {
            key: "type",
            label: "Type",
            render: (row) => (row.type as string).replace(/_/g, " "),
          },
          {
            key: "severity",
            label: "Severity",
            render: (row) => <StatusBadge status={row.severity as string} />,
          },
          { key: "description", label: "Description" },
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
