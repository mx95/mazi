"use client";

import { MobileShell } from "@/components/layout/mobile-nav";
import { JourneyCard } from "@/components/journey/journey-card";
import { JourneyCardSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { Route } from "lucide-react";
import { Bell } from "lucide-react";
import Link from "next/link";

interface HomeData {
  greeting: string;
  parentName: string;
  activeJourneys: Array<{
    id: string;
    childName: string;
    route: string;
    status: string;
    vehicleId?: string;
    driverName?: string;
    eta?: string;
  }>;
  nextJourney?: {
    id: string;
    childName: string;
    route: string;
    status: string;
    pickupTime?: string;
  };
  unreadNotifications: number;
}

export default function ParentHomePage() {
  const { data, loading, error, refetch } = useApi<HomeData>("/api/parent/home", {
    refreshInterval: 10000,
  });

  return (
    <MobileShell role="parent">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-text-secondary text-sm">
              {data?.greeting ?? "Good afternoon"}
            </p>
            <h1 className="text-2xl font-bold text-text-primary">
              {data ? `${data.greeting}, ${data.parentName}` : "Loading..."}
            </h1>
          </div>
          <Link
            href="/parent/profile"
            className="relative w-11 h-11 rounded-full bg-surface border border-border flex items-center justify-center"
          >
            <Bell size={20} className="text-text-secondary" />
            {(data?.unreadNotifications ?? 0) > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-error text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {data?.unreadNotifications}
              </span>
            )}
          </Link>
        </div>

        <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-3">
          Today
        </h2>

        {loading && (
          <div className="space-y-3">
            <JourneyCardSkeleton />
            <JourneyCardSkeleton />
          </div>
        )}

        {error && (
          <EmptyState
            title="Couldn't load journeys"
            description={error}
            action={
              <button
                onClick={refetch}
                className="text-primary font-semibold text-sm"
              >
                Try Again
              </button>
            }
          />
        )}

        {!loading && !error && data?.activeJourneys.length === 0 && (
          <EmptyState
            icon={Route}
            title="No active journeys today"
            description={
              data.nextJourney
                ? `Next: ${data.nextJourney.childName} — ${data.nextJourney.route}`
                : "Schedule a transport plan to get started."
            }
            action={
              <Link
                href="/parent/journeys"
                className="text-primary font-semibold text-sm"
              >
                View Journeys
              </Link>
            }
          />
        )}

        {!loading && data?.activeJourneys.map((journey) => (
          <div key={journey.id} className="mb-3">
            <JourneyCard
              journey={{
                ...journey,
                timeline: buildTimeline(journey.status),
              }}
            />
          </div>
        ))}
      </div>
    </MobileShell>
  );
}

function buildTimeline(status: string) {
  const steps = [
    { label: "School", key: "pickup" },
    { label: "Vehicle", key: "vehicle" },
    { label: "Activity", key: "activity" },
    { label: "Home", key: "home" },
  ];

  const statusOrder = [
    "SCHEDULED",
    "DRIVER_ASSIGNED",
    "DRIVER_ARRIVED",
    "PICKUP_PENDING",
    "CHILD_ONBOARD",
    "EN_ROUTE",
    "ARRIVED_DESTINATION",
    "CHILD_HANDED_OVER",
    "COMPLETED",
  ];
  const idx = statusOrder.indexOf(status);

  return steps.map((step, i) => ({
    label: step.label,
    status:
      i < Math.floor(idx / 2)
        ? ("completed" as const)
        : i === Math.floor(idx / 2)
          ? ("active" as const)
          : ("pending" as const),
  }));
}
