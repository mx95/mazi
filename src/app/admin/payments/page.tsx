"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { AdminDataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency } from "@/lib/utils";

export default function AdminPaymentsPage() {
  return (
    <AdminShell>
      <AdminDataTable
        title="Payments"
        entity="payments"
        columns={[
          {
            key: "parent",
            label: "Parent",
            render: (row) => {
              const parent = row.parent as { user: { firstName: string; lastName: string } };
              return `${parent.user.firstName} ${parent.user.lastName}`;
            },
          },
          {
            key: "amount",
            label: "Amount",
            render: (row) => formatCurrency(row.amount as number),
          },
          {
            key: "status",
            label: "Status",
            render: (row) => <StatusBadge status={row.status as string} />,
          },
          { key: "method", label: "Method" },
        ]}
      />
    </AdminShell>
  );
}
