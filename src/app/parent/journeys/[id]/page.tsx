"use client";

import { use } from "react";
import { MobileShell } from "@/components/layout/mobile-nav";
import { VehicleMap } from "@/components/map/vehicle-map";
import { Timeline } from "@/components/journey/timeline";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { JourneyCardSkeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/empty-state";
import { useApi, apiPost } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { Car, User, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { getStatusLabel } from "@/lib/services/journey-state-machine";
import { JourneyStatus } from "@prisma/client";

interface JourneyDetailData {
  journey: {
    id: string;
    status: string;
    origin: string;
    destination: string;
    pickupTime: string;
    expectedArrival: string;
    eta: string;
    child: { id: string; name: string } | null;
    vehicle: { id: string; make: string; model: string } | null;
    driver: { firstName: string; publicId: string } | null;
    timeline: Array<{
      id: string;
      timestamp: string;
      title: string;
      location?: string;
      actorName?: string;
      verificationMethod?: string;
    }>;
    stops: Array<{ name: string; latitude?: number; longitude?: number }>;
  };
  gps: {
    position: { latitude: number; longitude: number; timestamp: string } | null;
    status: { online: boolean; lastUpdate: string | null };
  };
}

export default function JourneyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { toast } = useToast();
  const { data, loading, error, refetch } = useApi<JourneyDetailData>(
    `/api/parent/journeys/${id}`,
    { refreshInterval: 5000 }
  );

  const handleMarkAbsent = async () => {
    if (!data?.journey.child) return;
    try {
      await apiPost(`/api/parent/journeys/${id}/absent`, {
        childId: data.journey.child.id,
      });
      toast("Child marked absent.");
      refetch();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    }
  };

  if (loading) {
    return (
      <MobileShell role="parent">
        <div className="px-4 pt-4">
          <JourneyCardSkeleton />
        </div>
      </MobileShell>
    );
  }

  if (error || !data) {
    return (
      <MobileShell role="parent">
        <ErrorState message="We couldn't load the journey." onRetry={refetch} />
      </MobileShell>
    );
  }

  const { journey, gps } = data;
  const markers = [];
  if (gps.position) {
    markers.push({
      id: "vehicle",
      latitude: gps.position.latitude,
      longitude: gps.position.longitude,
      label: journey.vehicle?.id,
      type: "vehicle" as const,
    });
  }
  if (journey.stops.length > 0) {
    const dest = journey.stops[journey.stops.length - 1];
    if (dest.latitude && dest.longitude) {
      markers.push({
        id: "dest",
        latitude: dest.latitude,
        longitude: dest.longitude,
        label: journey.destination,
        type: "destination" as const,
      });
    }
  }

  const statusLabel = getStatusLabel(journey.status as JourneyStatus);
  const childFirstName = journey.child?.name.split(" ")[0];

  return (
    <MobileShell role="parent">
      <div className="px-4 pt-4 pb-4">
        <Link
          href="/parent/journeys"
          className="flex items-center gap-1 text-sm text-text-secondary mb-4"
        >
          <ChevronLeft size={18} />
          Back
        </Link>

        <div className="mb-4">
          <h1 className="text-2xl font-bold">
            {childFirstName}&apos;s journey
          </h1>
          <p className="text-text-secondary mt-1">
            {statusLabel === "En Route"
              ? `On the way to ${journey.destination}`
              : statusLabel}
          </p>
          <div className="mt-2">
            <StatusBadge status={journey.status} showDot />
          </div>
        </div>

        <VehicleMap
          markers={markers}
          height={300}
          showLiveIndicator={gps.status.online}
          lastUpdated={gps.position?.timestamp}
          className="mb-4"
        />

        <Card className="mb-4 space-y-3">
          {journey.vehicle && (
            <div className="flex items-center gap-3">
              <Car size={20} className="text-primary" />
              <div>
                <p className="font-semibold">Vehicle {journey.vehicle.id}</p>
                <p className="text-sm text-text-secondary">
                  {journey.vehicle.make} {journey.vehicle.model}
                </p>
              </div>
            </div>
          )}
          {journey.driver && (
            <div className="flex items-center gap-3">
              <User size={20} className="text-primary" />
              <div>
                <p className="font-semibold">Driver {journey.driver.firstName}</p>
                <p className="text-sm text-text-secondary">
                  ID: {journey.driver.publicId}
                </p>
              </div>
            </div>
          )}
          <div className="pt-2 border-t border-border">
            <p className="text-sm text-text-secondary">ETA</p>
            <p className="text-lg font-bold text-text-primary">{journey.eta}</p>
          </div>
        </Card>

        <h2 className="text-lg font-bold mb-3">Journey Status</h2>
        <Card className="mb-4">
          <Timeline
            events={journey.timeline.map((e, i) => ({
              ...e,
              timestamp: e.timestamp,
              status:
                i < journey.timeline.length - 1
                  ? "completed"
                  : ("active" as const),
            }))}
          />
        </Card>

        {["SCHEDULED", "DRIVER_ASSIGNED", "DRIVER_ARRIVED", "PICKUP_PENDING"].includes(
          journey.status
        ) && (
          <Button variant="secondary" className="w-full" onClick={handleMarkAbsent}>
            Mark absent today
          </Button>
        )}
      </div>
    </MobileShell>
  );
}
