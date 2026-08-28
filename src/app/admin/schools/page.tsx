"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";

export default function AdminSchoolsPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Schools"
        entity="schools"
        columns={[
          { key: "name", label: "Name" },
          { key: "address", label: "Address" },
          {
            key: "_count",
            label: "Children",
            render: (row) => (row._count as { children: number }).children,
          },
        ]}
      />
    </AdminShell>
  );
}
