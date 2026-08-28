"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";

export default function AdminChildrenPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Children"
        entity="children"
        columns={[
          { key: "name", label: "Name" },
          { key: "parent", label: "Parent" },
          { key: "school", label: "School" },
          { key: "activePlans", label: "Active Plans" },
          { key: "currentStatus", label: "Status" },
          { key: "publicId", label: "QR ID" },
        ]}
      />
    </AdminShell>
  );
}
