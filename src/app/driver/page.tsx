"use client";

import Link from "next/link";
import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { JourneyCardSkeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { Route, Users } from "lucide-react";

interface DriverHomeData {
  greeting: string;
  driverName: string;
  routesToday: number;
  childrenToday: number;
  activeJourney?: {
    id: string;
    routeName: string;
    time: string;
    childrenCount: number;
    status: string;
    vehicle?: string;
  };
}

export default function DriverHomePage() {
  const { data, loading } = useApi<DriverHomeData>("/api/driver/home", {
    refreshInterval: 10000,
  });

  return (
    <MobileShell role="driver">
      <div className="px-4 pt-6 pb-4">
        <p className="text-text-secondary text-sm">
          {data?.greeting ?? "Good afternoon"}
        </p>
        <h1 className="text-2xl font-bold mb-6">
          {data ? `${data.greeting}, ${data.driverName}` : "Loading..."}
        </h1>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card className="text-center py-4">
            <Route size={24} className="text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold">{data?.routesToday ?? "—"}</p>
            <p className="text-xs text-text-secondary">Routes</p>
          </Card>
          <Card className="text-center py-4">
            <Users size={24} className="text-secondary mx-auto mb-2" />
            <p className="text-2xl font-bold">{data?.childrenToday ?? "—"}</p>
            <p className="text-xs text-text-secondary">Children</p>
          </Card>
        </div>

        {loading && <JourneyCardSkeleton />}

        {data?.activeJourney && (
          <Card className="space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-primary uppercase">Route 1</p>
                <h3 className="font-bold text-lg mt-1">
                  {data.activeJourney.routeName}
                </h3>
                <p className="text-sm text-text-secondary">
                  {data.activeJourney.time}
                </p>
              </div>
              <StatusBadge status={data.activeJourney.status} showDot />
            </div>
            <p className="text-sm text-text-secondary">
              {data.activeJourney.childrenCount} children
              {data.activeJourney.vehicle &&
                ` · Vehicle ${data.activeJourney.vehicle}`}
            </p>
            <Link href={`/driver/routes/${data.activeJourney.id}`}>
              <Button className="w-full">Open Route</Button>
            </Link>
          </Card>
        )}
      </div>
    </MobileShell>
  );
}
