"use client";

import { use, useState } from "react";
import { MobileShell } from "@/components/layout/mobile-nav";
import { VehicleMap } from "@/components/map/vehicle-map";
import { QrScanner } from "@/components/driver/qr-scanner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useApi, apiPost } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { ChevronLeft, AlertTriangle } from "lucide-react";
import Link from "next/link";

interface RouteDetailData {
  journey: {
    id: string;
    status: string;
    originName: string;
    destinationName: string;
    pickupTime: string;
    expectedArrival: string;
    route?: {
      name: string;
      stops: Array<{
        name: string;
        pickupTime?: string;
        latitude?: number;
        longitude?: number;
      }>;
    };
    vehicle?: { vehiclePublicId: string; make: string; model: string };
    driver?: { user: { firstName: string; lastName: string } };
    children: Array<{
      id: string;
      status: string;
      child: { id: string; firstName: string; lastName: string; publicId: string };
    }>;
    timelineEvents: Array<{ id: string; title: string; timestamp: string }>;
  };
  gpsPosition: { latitude: number; longitude: number } | null;
}

interface PickupValidation {
  authorized: boolean;
  child?: { id: string; firstName: string; lastName: string };
  errors: string[];
}

export default function DriverRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { toast } = useToast();
  const [showScanner, setShowScanner] = useState(false);
  const [pickupResult, setPickupResult] = useState<PickupValidation | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showSos, setShowSos] = useState(false);
  const [showAbsentModal, setShowAbsentModal] = useState<string | null>(null);

  const { data, loading, refetch } = useApi<RouteDetailData>(
    `/api/driver/journeys/${id}`,
    { refreshInterval: 5000 }
  );

  const performAction = async (action: string, extra?: Record<string, unknown>) => {
    setActionLoading(true);
    try {
      await apiPost(`/api/driver/journeys/${id}`, { action, ...extra });
      toast("Action completed.");
      refetch();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleScan = async (token: string) => {
    setShowScanner(false);
    try {
      const result = await apiPost<PickupValidation>(
        `/api/driver/journeys/${id}`,
        { action: "validate_pickup", qrToken: token }
      );
      setPickupResult(result);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Scan failed", "error");
    }
  };

  const confirmPickup = async () => {
    if (!pickupResult?.child) return;
    await performAction("confirm_pickup", {
      childId: pickupResult.child.id,
      locationName: data?.journey.originName,
    });
    setPickupResult(null);
  };

  if (loading || !data) {
    return (
      <MobileShell role="driver">
        <div className="px-4 pt-4">Loading route...</div>
      </MobileShell>
    );
  }

  const { journey, gpsPosition } = data;
  const isMoving = journey.status === "EN_ROUTE";

  return (
    <MobileShell role="driver">
      <div className="px-4 pt-4 pb-4">
        <div className="flex items-center justify-between mb-4">
          <Link
            href="/driver"
            className="flex items-center gap-1 text-sm text-text-secondary"
          >
            <ChevronLeft size={18} />
            Back
          </Link>
          <button
            onClick={() => setShowSos(true)}
            className="px-3 py-1.5 bg-error text-white text-xs font-bold rounded-full"
          >
            SOS
          </button>
        </div>

        <h1 className="text-xl font-bold">{journey.route?.name ?? "Route"}</h1>
        <p className="text-sm text-text-secondary">
          {journey.pickupTime} – {journey.expectedArrival}
        </p>
        <div className="mt-2 mb-4">
          <StatusBadge status={journey.status} showDot />
        </div>

        {isMoving && (
          <div className="bg-warning/10 text-warning text-sm font-medium px-3 py-2 rounded-[10px] mb-4">
            Vehicle moving — interaction limited.
          </div>
        )}

        <VehicleMap
          markers={
            gpsPosition
              ? [
                  {
                    id: "vehicle",
                    latitude: gpsPosition.latitude,
                    longitude: gpsPosition.longitude,
                    label: journey.vehicle?.vehiclePublicId,
                    type: "vehicle",
                  },
                ]
              : []
          }
          height={220}
          showLiveIndicator
          className="mb-4"
        />

        <div className="flex flex-wrap gap-2 mb-4">
          {journey.status === "DRIVER_ASSIGNED" && (
            <Button
              size="sm"
              loading={actionLoading}
              onClick={() => performAction("arrive")}
            >
              Arrive at School
            </Button>
          )}
          {["DRIVER_ARRIVED", "PICKUP_PENDING"].includes(journey.status) && (
            <Button size="sm" onClick={() => setShowScanner(true)}>
              Scan Child
            </Button>
          )}
          {["CHILD_ONBOARD", "PICKUP_PENDING"].includes(journey.status) && (
            <Button
              size="sm"
              variant="secondary"
              loading={actionLoading}
              onClick={() => performAction("start")}
            >
              Start Route
            </Button>
          )}
          {journey.status === "EN_ROUTE" && (
            <Button
              size="sm"
              loading={actionLoading}
              onClick={() => performAction("arrive_destination")}
            >
              Arrive Destination
            </Button>
          )}
          {journey.status === "ARRIVED_DESTINATION" && (
            <Button
              size="sm"
              loading={actionLoading}
              onClick={() => performAction("complete")}
            >
              Complete Route
            </Button>
          )}
        </div>

        <h2 className="font-bold mb-3">Stops</h2>
        <div className="space-y-2 mb-6">
          {journey.route?.stops.map((stop, i) => (
            <Card key={i} className="py-3">
              <p className="text-xs font-bold text-primary">STOP {i + 1}</p>
              <p className="font-semibold">{stop.name}</p>
              <p className="text-sm text-text-secondary">{stop.pickupTime}</p>
            </Card>
          ))}
          <Card className="py-3 border-secondary/30">
            <p className="text-xs font-bold text-secondary">DESTINATION</p>
            <p className="font-semibold">{journey.destinationName}</p>
            <p className="text-sm text-text-secondary">{journey.expectedArrival}</p>
            <p className="text-sm text-text-secondary">
              {journey.children.filter((c) => c.status === "ONBOARD").length}{" "}
              children onboard
            </p>
          </Card>
        </div>

        <h2 className="font-bold mb-3">Children</h2>
        <div className="space-y-2">
          {journey.children.map((jc) => (
            <Card key={jc.id} className="py-3">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold">
                    {jc.child.firstName} {jc.child.lastName.charAt(0)}.
                  </p>
                  <p className="text-xs text-text-secondary">
                    Expected: {journey.pickupTime}
                  </p>
                </div>
                <StatusBadge status={jc.status} showDot={jc.status === "ONBOARD"} />
              </div>
              <div className="flex gap-2 mt-2">
                {jc.status === "ONBOARD" &&
                  journey.status === "ARRIVED_DESTINATION" && (
                    <Button
                      size="sm"
                      className="flex-1"
                      loading={actionLoading}
                      onClick={() =>
                        performAction("confirm_dropoff", {
                          childId: jc.child.id,
                          locationName: journey.destinationName,
                        })
                      }
                    >
                      Confirm Drop-off
                    </Button>
                  )}
                {jc.status === "WAITING" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setShowAbsentModal(jc.child.id)}
                  >
                    Not present
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {showScanner && (
        <QrScanner onScan={handleScan} onClose={() => setShowScanner(false)} />
      )}

      {pickupResult && (
        <div className="fixed inset-0 z-50 bg-dark-navy/80 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm text-center space-y-4">
            {pickupResult.authorized ? (
              <>
                <div className="text-4xl text-success">✓</div>
                <h2 className="text-xl font-bold text-success">PICKUP VERIFIED</h2>
                <p className="font-semibold">
                  {pickupResult.child?.firstName} {pickupResult.child?.lastName}
                </p>
                <p className="text-sm text-text-secondary">
                  {journey.originName} → {journey.destinationName}
                </p>
                <Button className="w-full" onClick={confirmPickup}>
                  Confirm Pickup
                </Button>
              </>
            ) : (
              <>
                <div className="text-4xl text-error">✕</div>
                <h2 className="text-xl font-bold text-error">
                  PICKUP NOT AUTHORIZED
                </h2>
                <p className="text-sm text-text-secondary">
                  {pickupResult.errors.join(". ")}
                </p>
              </>
            )}
            <Button variant="secondary" className="w-full" onClick={() => setPickupResult(null)}>
              Close
            </Button>
          </Card>
        </div>
      )}

      {showAbsentModal && (
        <div className="fixed inset-0 z-50 bg-dark-navy/80 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm space-y-3">
            <h2 className="font-bold">Child not present</h2>
            <p className="text-sm text-text-secondary">Select a reason:</p>
            {["Child absent", "Parent cancelled", "School issue", "Unknown"].map(
              (reason) => (
                <Button
                  key={reason}
                  variant="secondary"
                  className="w-full"
                  onClick={async () => {
                    await performAction("child_absent", {
                      childId: showAbsentModal,
                      reason,
                    });
                    setShowAbsentModal(null);
                  }}
                >
                  {reason}
                </Button>
              )
            )}
            <Button variant="ghost" onClick={() => setShowAbsentModal(null)}>
              Cancel
            </Button>
          </Card>
        </div>
      )}

      {showSos && (
        <div className="fixed inset-0 z-50 bg-dark-navy/80 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm space-y-3">
            <div className="flex items-center gap-2 text-error">
              <AlertTriangle size={24} />
              <h2 className="font-bold text-lg">Emergency assistance</h2>
            </div>
            <Button variant="danger" className="w-full">
              Call emergency services (Demo)
            </Button>
            <Button variant="secondary" className="w-full">
              Contact dispatch (Demo)
            </Button>
            <Button variant="secondary" className="w-full">
              Report incident
            </Button>
            <Button variant="ghost" onClick={() => setShowSos(false)}>
              Cancel
            </Button>
          </Card>
        </div>
      )}
    </MobileShell>
  );
}
