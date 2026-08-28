"use client";

import { AdminShell } from "@/components/layout/admin-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useApi, apiPost } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";

interface SimulationData {
  demoJourney?: {
    id: string;
    status: string;
    originName: string;
    destinationName: string;
    children: Array<{
      child: { id: string; firstName: string; lastName: string; publicId: string; status?: string };
      status: string;
    }>;
    driver?: { user: { firstName: string } };
    vehicle?: { vehiclePublicId: string };
  };
}

export default function AdminSimulationPage() {
  const { toast } = useToast();
  const { data, refetch } = useApi<SimulationData>("/api/admin/simulation");
  const journey = data?.demoJourney;
  const maria = journey?.children.find((c) => c.child.firstName === "Maria");
  const andreas = journey?.children.find((c) => c.child.firstName === "Andreas");

  const runAction = async (action: string, extra?: Record<string, unknown>) => {
    if (!journey) return;
    try {
      await apiPost("/api/admin/simulation", {
        action,
        journeyId: journey.id,
        ...extra,
      });
      toast(`Simulation: ${action.replace(/_/g, " ")}`);
      refetch();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    }
  };

  return (
    <AdminShell>
      <h1 className="text-2xl font-bold mb-2">Simulation Controls</h1>
      <p className="text-text-secondary mb-6">
        Demo mode — run the complete journey flow without physical GPS hardware.
      </p>

      {journey && (
        <Card className="mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold">
                {journey.originName} → {journey.destinationName}
              </h3>
              <p className="text-sm text-text-secondary">
                Driver: {journey.driver?.user.firstName} · Vehicle{" "}
                {journey.vehicle?.vehiclePublicId}
              </p>
            </div>
            <StatusBadge status={journey.status} showDot />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {journey.children.map((jc) => (
              <span
                key={jc.child.id}
                className="text-xs bg-background px-2 py-1 rounded-full"
              >
                {jc.child.firstName}: {jc.status}
              </span>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl">
        <Button onClick={() => runAction("driver_arrives")}>Driver Arrives</Button>
        <Button
          onClick={() =>
            runAction("scan_child", { qrToken: maria?.child.publicId })
          }
        >
          Scan Maria
        </Button>
        <Button
          onClick={() =>
            runAction("scan_child", { qrToken: andreas?.child.publicId })
          }
        >
          Scan Andreas
        </Button>
        <Button onClick={() => runAction("start_route")}>Start Route</Button>
        <Button onClick={() => runAction("move_vehicle")}>Move Vehicle</Button>
        <Button onClick={() => runAction("arrive_destination")}>
          Arrive Destination
        </Button>
        <Button
          onClick={() =>
            runAction("complete_dropoff", { childId: maria?.child.id })
          }
        >
          Complete Drop-off
        </Button>
        <Button
          variant="danger"
          onClick={() =>
            runAction("create_incident", { childId: maria?.child.id })
          }
        >
          Create Incident
        </Button>
      </div>
    </AdminShell>
  );
}
