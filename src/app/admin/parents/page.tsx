"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";

export default function AdminParentsPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Parents"
        entity="parents"
        columns={[
          {
            key: "user",
            label: "Name",
            render: (row) => {
              const user = row.user as { firstName: string; lastName: string };
              return `${user.firstName} ${user.lastName}`;
            },
          },
          {
            key: "email",
            label: "Email",
            render: (row) => (row.user as { email: string }).email,
          },
          {
            key: "children",
            label: "Children",
            render: (row) => (row.children as unknown[]).length,
          },
        ]}
      />
    </AdminShell>
  );
}
