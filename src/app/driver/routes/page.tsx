"use client";

import Link from "next/link";
import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { useApi } from "@/hooks/use-api";

interface DriverHomeData {
  journeys: Array<{
    id: string;
    pickupTime: string;
    expectedArrival: string;
    status: string;
    originName: string;
    destinationName: string;
    route?: { name: string };
    children: Array<{ child: { firstName: string; lastName: string } }>;
  }>;
}

export default function DriverRoutesPage() {
  const { data } = useApi<DriverHomeData>("/api/driver/home");

  return (
    <MobileShell role="driver">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-4">Routes</h1>
        <div className="space-y-3">
          {data?.journeys.map((j) => (
            <Link key={j.id} href={`/driver/routes/${j.id}`}>
              <Card>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">
                      {j.route?.name ?? `${j.originName} → ${j.destinationName}`}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {j.pickupTime} – {j.expectedArrival}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {j.children.length} children
                    </p>
                  </div>
                  <StatusBadge status={j.status} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </MobileShell>
  );
}
