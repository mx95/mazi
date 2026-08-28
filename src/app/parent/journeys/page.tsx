"use client";

import { useState } from "react";
import { MobileShell } from "@/components/layout/mobile-nav";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { formatCyprusDate } from "@/lib/datetime";
import Link from "next/link";
import { Route } from "lucide-react";

type Filter = "all" | "today" | "upcoming" | "past";

interface JourneyListData {
  journeys: Array<{
    id: string;
    date: string;
    pickupTime: string;
    expectedArrival: string;
    status: string;
    route: string;
    children: string[];
    driver?: string;
    vehicle?: string;
    isToday: boolean;
  }>;
}

export default function ParentJourneysPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const { data, loading, error, refetch } = useApi<JourneyListData>(
    `/api/parent/journeys?filter=${filter}`
  );

  const filters: { key: Filter; label: string }[] = [
    { key: "upcoming", label: "Upcoming" },
    { key: "today", label: "Today" },
    { key: "past", label: "Past" },
    { key: "all", label: "All" },
  ];

  return (
    <MobileShell role="parent">
      <div className="px-4 pt-6">
        <h1 className="text-2xl font-bold mb-4">Journeys</h1>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                filter === f.key
                  ? "bg-primary text-white"
                  : "bg-surface border border-border text-text-secondary"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading && <TableSkeleton rows={4} />}

        {!loading && !error && data?.journeys.length === 0 && (
          <EmptyState
            icon={Route}
            title="No journeys found"
            description="Journeys will appear here once transport plans are active."
          />
        )}

        <div className="space-y-3 pb-4">
          {data?.journeys.map((j) => (
            <Link key={j.id} href={`/parent/journeys/${j.id}`}>
              <Card className="space-y-2 hover:border-primary/30 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-text-secondary">
                      {formatCyprusDate(j.date)} · {j.pickupTime}
                    </p>
                    <p className="font-semibold text-text-primary mt-0.5">
                      {j.children.join(", ")}
                    </p>
                    <p className="text-sm text-text-secondary">{j.route}</p>
                  </div>
                  <StatusBadge status={j.status} />
                </div>
                {(j.driver || j.vehicle) && (
                  <p className="text-xs text-text-secondary">
                    {j.driver && `Driver ${j.driver}`}
                    {j.driver && j.vehicle && " · "}
                    {j.vehicle && `Vehicle ${j.vehicle}`}
                  </p>
                )}
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </MobileShell>
  );
}
