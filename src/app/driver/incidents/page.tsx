"use client";

import { useState } from "react";
import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useApi, apiPost } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { AlertTriangle } from "lucide-react";

interface IncidentsData {
  incidents: Array<{
    id: string;
    type: string;
    severity: string;
    description?: string;
    status: string;
    timestamp: string;
    location?: string;
  }>;
}

export default function DriverIncidentsPage() {
  const { toast } = useToast();
  const { data, refetch } = useApi<IncidentsData>("/api/driver/incidents");
  const [showReport, setShowReport] = useState(false);

  const reportIncident = async (type: string) => {
    try {
      await apiPost("/api/driver/incidents", {
        type,
        severity: type === "MEDICAL_EMERGENCY" ? "CRITICAL" : "MEDIUM",
        description: `Driver reported: ${type.replace(/_/g, " ").toLowerCase()}`,
        location: "Larnaca",
      });
      toast("Incident reported.");
      setShowReport(false);
      refetch();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    }
  };

  return (
    <MobileShell role="driver">
      <div className="px-4 pt-6 pb-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Incidents</h1>
          <Button size="sm" onClick={() => setShowReport(true)}>
            Report
          </Button>
        </div>

        {!data?.incidents.length && (
          <EmptyState
            icon={AlertTriangle}
            title="No incidents"
            description="Report any issues during your routes here."
          />
        )}

        <div className="space-y-3">
          {data?.incidents.map((inc) => (
            <Card key={inc.id}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">
                    {inc.type.replace(/_/g, " ")}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {inc.description}
                  </p>
                  <p className="text-xs text-muted mt-1">{inc.location}</p>
                </div>
                <StatusBadge status={inc.severity} />
              </div>
            </Card>
          ))}
        </div>
      </div>

      {showReport && (
        <div className="fixed inset-0 z-50 bg-dark-navy/80 flex items-end sm:items-center justify-center p-4">
          <Card className="w-full max-w-md space-y-2">
            <h2 className="font-bold text-lg mb-2">Report Incident</h2>
            {[
              "CHILD_NOT_PRESENT",
              "VEHICLE_PROBLEM",
              "TRAFFIC_DELAY",
              "ACCIDENT",
              "MEDICAL_EMERGENCY",
              "CHILD_BEHAVIOUR",
              "ROUTE_OBSTRUCTION",
              "OTHER",
            ].map((type) => (
              <Button
                key={type}
                variant="secondary"
                className="w-full justify-start"
                onClick={() => reportIncident(type)}
              >
                {type.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
              </Button>
            ))}
            <Button variant="ghost" onClick={() => setShowReport(false)}>
              Cancel
            </Button>
          </Card>
        </div>
      )}
    </MobileShell>
  );
}
