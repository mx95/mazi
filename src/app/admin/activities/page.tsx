"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";

export default function AdminActivitiesPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Activity Centres"
        entity="activities"
        columns={[
          { key: "name", label: "Name" },
          { key: "address", label: "Address" },
          {
            key: "_count",
            label: "Plans",
            render: (row) => (row._count as { transportPlans: number }).transportPlans,
          },
        ]}
      />
    </AdminShell>
  );
}
