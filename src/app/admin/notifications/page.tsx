"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";

export default function AdminNotificationsPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Notifications"
        entity="notifications"
        columns={[
          {
            key: "user",
            label: "User",
            render: (row) => {
              const user = row.user as { firstName: string; lastName: string };
              return `${user.firstName} ${user.lastName}`;
            },
          },
          { key: "title", label: "Title" },
          { key: "message", label: "Message" },
        ]}
      />
    </AdminShell>
  );
}
