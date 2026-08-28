import Link from "next/link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { ACTIVE_JOURNEY_STATUSES } from "@/lib/services/journey-state-machine";
import { JourneyStatus } from "@prisma/client";
import { Car, User } from "lucide-react";

export interface JourneyCardData {
  id: string;
  childName: string;
  route: string;
  status: JourneyStatus | string;
  vehicleId?: string;
  driverName?: string;
  eta?: string;
  timeline?: { label: string; status: "completed" | "active" | "pending"; time?: string }[];
}

export function JourneyCard({ journey }: { journey: JourneyCardData }) {
  const isActive = ACTIVE_JOURNEY_STATUSES.includes(journey.status as JourneyStatus);

  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-text-primary">{journey.childName}</h3>
          <p className="text-sm text-text-secondary mt-0.5">{journey.route}</p>
        </div>
        <StatusBadge status={journey.status} showDot={isActive} />
      </div>

      {(journey.vehicleId || journey.driverName) && (
        <div className="flex gap-4 text-sm text-text-secondary">
          {journey.vehicleId && (
            <span className="flex items-center gap-1.5">
              <Car size={16} />
              Vehicle {journey.vehicleId}
            </span>
          )}
          {journey.driverName && (
            <span className="flex items-center gap-1.5">
              <User size={16} />
              {journey.driverName}
            </span>
          )}
        </div>
      )}

      {journey.eta && (
        <p className="text-sm">
          <span className="text-text-secondary">ETA </span>
          <span className="font-semibold text-text-primary">{journey.eta}</span>
        </p>
      )}

      {journey.timeline && (
        <div className="space-y-1.5 pt-1 border-t border-border">
          {journey.timeline.map((step, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span
                className={
                  step.status === "completed"
                    ? "text-success"
                    : step.status === "active"
                      ? "text-primary"
                      : "text-muted"
                }
              >
                {step.status === "completed" ? "✓" : step.status === "active" ? "●" : "○"}
              </span>
              <span className="text-text-secondary">{step.label}</span>
              {step.time && (
                <span className="text-muted ml-auto">{step.time}</span>
              )}
            </div>
          ))}
        </div>
      )}

      <Link href={`/parent/journeys/${journey.id}`}>
        <Button className="w-full" variant={isActive ? "primary" : "secondary"}>
          View Journey
        </Button>
      </Link>
    </Card>
  );
}
