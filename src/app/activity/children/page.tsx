"use client";

import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";

export default function ActivityChildrenPage() {
  const { data } = useApi<{
    arrivals: Array<{ childName: string; expectedTime: string; status: string }>;
  }>("/api/activity/dashboard");

  return (
    <MobileShell role="activity">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-4">Children</h1>
        <div className="space-y-2">
          {data?.arrivals.map((a, i) => (
            <Card key={i}>
              <p className="font-semibold">{a.childName}</p>
              <p className="text-sm text-text-secondary">{a.expectedTime}</p>
            </Card>
          ))}
        </div>
      </div>
    </MobileShell>
  );
}
