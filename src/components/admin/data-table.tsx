"use client";

import { Card } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/skeleton";
import { ErrorState, EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";

interface Column {
  key: string;
  label: string;
  render?: (row: Record<string, unknown>) => React.ReactNode;
}

interface AdminDataTableProps {
  title: string;
  entity: string;
  columns: Column[];
}

export function AdminDataTable({
  title,
  entity,
  columns,
}: AdminDataTableProps) {
  const { data, loading, error, refetch } = useApi<Record<string, unknown[]>>(
    `/api/admin/data?entity=${entity}`
  );

  const rows =
    (data?.[entity] as Record<string, unknown>[] | undefined) ??
    (data?.[Object.keys(data ?? {})[0] ?? ""] as Record<string, unknown>[] | undefined) ??
    [];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{title}</h1>

      {loading && <TableSkeleton />}
      {error && <ErrorState message={error} onRetry={refetch} />}

      {!loading && !error && rows.length === 0 && (
        <EmptyState title={`No ${title.toLowerCase()} found`} />
      )}

      {!loading && !error && rows.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-text-secondary">
                {columns.map((col) => (
                  <th key={col.key + col.label} className="p-4 font-semibold">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b border-border last:border-0 hover:bg-background/50">
                  {columns.map((col) => (
                    <td key={col.key + col.label} className="p-4">
                      {col.render
                        ? col.render(row)
                        : String(row[col.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
