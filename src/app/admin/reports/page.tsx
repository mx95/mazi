"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { Card } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { PricingService } from "@/lib/services/pricing-service";
import { businessConfig } from "@/config/business";

export default function AdminReportsPage() {
  const { data } = useApi<{ financials: { activeChildren: number; estimatedGMV: number } }>(
    "/api/admin/dashboard"
  );

  const breakdown = PricingService.calculateBreakdown(299, 1);

  return (
    <AdminShell>
      <h1 className="text-2xl font-bold mb-2">Reports</h1>
      <p className="text-text-secondary mb-6">Demo / planning figures</p>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {[
          { label: "MRR", value: formatCurrency(data?.financials.estimatedGMV ?? 42458, true) },
          { label: "Active subscriptions", value: data?.financials.activeChildren ?? 142 },
          { label: "Avg monthly price", value: formatCurrency(299, true) },
          { label: "Platform commission", value: "20%" },
          { label: "Est. contribution/child", value: formatCurrency(breakdown.estimatedContribution, true) },
          { label: "VAT assumption", value: `${businessConfig.vatRate * 100}%` },
        ].map((m) => (
          <Card key={m.label}>
            <p className="text-2xl font-bold">{m.value}</p>
            <p className="text-sm text-text-secondary">{m.label}</p>
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
