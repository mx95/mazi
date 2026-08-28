"use client";

import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useApi, apiPost } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";

interface ActivityData {
  centre: { name: string };
  expectedArrivals: number;
  arrivals: Array<{
    id: string;
    journeyId: string;
    childId: string;
    childName: string;
    expectedTime: string;
    status: string;
    arrivedAt?: string;
    driverName?: string;
  }>;
}

export default function ActivityDashboardPage() {
  const { toast } = useToast();
  const { data, refetch } = useApi<ActivityData>("/api/activity/dashboard", {
    refreshInterval: 10000,
  });

  const confirmReceived = async (journeyId: string, childId: string) => {
    try {
      await apiPost("/api/activity/dashboard", { journeyId, childId });
      toast("Child received confirmed.");
      refetch();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    }
  };

  return (
    <MobileShell role="activity">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold">{data?.centre.name ?? "Activity Centre"}</h1>
        <p className="text-text-secondary text-sm mb-6">Expected arrivals today</p>

        <Card className="mb-6 text-center py-4">
          <p className="text-3xl font-bold text-primary">
            {data?.expectedArrivals ?? 0}
          </p>
          <p className="text-sm text-text-secondary">children expected</p>
        </Card>

        <div className="space-y-3">
          {data?.arrivals.map((a) => (
            <Card key={a.id}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{a.childName}</p>
                  <p className="text-sm text-text-secondary">
                    Expected {a.expectedTime}
                    {a.driverName && ` · Driver ${a.driverName}`}
                  </p>
                </div>
                <StatusBadge
                  status={a.status === "ARRIVED" ? "ARRIVED" : a.status === "EN_ROUTE" ? "EN_ROUTE" : "SCHEDULED"}
                  showDot={a.status === "EN_ROUTE"}
                />
              </div>
              {a.status !== "ARRIVED" && a.status === "EN_ROUTE" && (
                <Button
                  size="sm"
                  className="w-full mt-3"
                  onClick={() => confirmReceived(a.journeyId, a.childId)}
                >
                  Child received
                </Button>
              )}
            </Card>
          ))}
        </div>
      </div>
    </MobileShell>
  );
}
