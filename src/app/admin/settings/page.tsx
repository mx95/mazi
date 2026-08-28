"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { Card } from "@/components/ui/card";
import { brand } from "@/config/brand";
import { businessConfig } from "@/config/business";

export default function AdminSettingsPage() {
  return (
    <AdminShell>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      <div className="grid gap-4 max-w-2xl">
        <Card>
          <h3 className="font-bold mb-2">Brand</h3>
          <p className="text-sm text-text-secondary">Name: {brand.name}</p>
          <p className="text-sm text-text-secondary">Tagline: {brand.tagline}</p>
          <p className="text-sm text-text-secondary">Timezone: {brand.timezone}</p>
        </Card>
        <Card>
          <h3 className="font-bold mb-2">Business Configuration</h3>
          <p className="text-sm text-text-secondary">VAT Rate: {businessConfig.vatRate * 100}%</p>
          <p className="text-sm text-text-secondary">Platform Commission: {businessConfig.platformCommissionRate * 100}%</p>
          <p className="text-sm text-text-secondary">Cancellation Cutoff: {businessConfig.cancellationCutoffHours}h</p>
          <p className="text-sm text-text-secondary">Simulation Mode: {businessConfig.simulationMode ? "On" : "Off"}</p>
        </Card>
        <Card>
          <h3 className="font-bold mb-2">Pricing Plans</h3>
          {Object.entries(businessConfig.plans).map(([key, plan]) => (
            <p key={key} className="text-sm text-text-secondary">
              {plan.name}: €{plan.price}/month
            </p>
          ))}
        </Card>
      </div>
    </AdminShell>
  );
}
