"use client";

import { use } from "react";
import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useApi } from "@/hooks/use-api";
import { ChevronLeft, QrCode } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatCyprusDate } from "@/lib/datetime";

interface ChildDetailData {
  child: {
    id: string;
    firstName: string;
    lastName: string;
    publicId: string;
    dateOfBirth: string;
    school?: { name: string };
    authorizedPeople: Array<{
      firstName: string;
      lastName: string;
      relationship: string;
    }>;
    transportPlans: Array<{
      id: string;
      originName: string;
      destinationName: string;
      daysOfWeek: string;
      arrivalTime: string;
      route?: { name: string };
      activityCentre?: { name: string };
    }>;
    journeyChildren: Array<{
      status: string;
      journey: {
        id: string;
        scheduledDate: string;
        originName: string;
        destinationName: string;
        status: string;
        pickupTime: string;
      };
    }>;
  };
}

export default function ChildDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [showQr, setShowQr] = useState(false);
  const { data, loading } = useApi<ChildDetailData>(`/api/parent/children/${id}`);

  if (loading || !data) {
    return (
      <MobileShell role="parent">
        <div className="px-4 pt-4">Loading...</div>
      </MobileShell>
    );
  }

  const { child } = data;

  return (
    <MobileShell role="parent">
      <div className="px-4 pt-4 pb-4">
        <Link
          href="/parent/children"
          className="flex items-center gap-1 text-sm text-text-secondary mb-4"
        >
          <ChevronLeft size={18} />
          Back
        </Link>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
            {child.firstName.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold">
              {child.firstName} {child.lastName}
            </h1>
            {child.school && (
              <p className="text-text-secondary">{child.school.name}</p>
            )}
          </div>
        </div>

        <Button className="w-full mb-4" onClick={() => setShowQr(!showQr)}>
          <QrCode size={18} className="mr-2" />
          {showQr ? "Hide QR Code" : "Show QR Code"}
        </Button>

        {showQr && (
          <Card className="mb-4 text-center py-6">
            <div className="w-40 h-40 mx-auto bg-background border-2 border-border rounded-[16px] flex items-center justify-center mb-3">
              <QrCode size={80} className="text-text-primary" />
            </div>
            <p className="font-mono font-bold text-lg">{child.publicId}</p>
            <p className="text-xs text-text-secondary mt-2">
              Opaque child identifier — no personal data encoded
            </p>
          </Card>
        )}

        <h2 className="text-lg font-bold mb-3">Transport Plans</h2>
        <div className="space-y-3 mb-6">
          {child.transportPlans.map((plan) => (
            <Card key={plan.id}>
              <p className="font-semibold">
                {plan.originName} → {plan.destinationName}
              </p>
              <p className="text-sm text-text-secondary mt-1">
                Arrival: {plan.arrivalTime}
              </p>
            </Card>
          ))}
        </div>

        <h2 className="text-lg font-bold mb-3">Upcoming Journeys</h2>
        <div className="space-y-3 mb-6">
          {child.journeyChildren.slice(0, 3).map((jc) => (
            <Link key={jc.journey.id} href={`/parent/journeys/${jc.journey.id}`}>
              <Card>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-text-secondary">
                      {formatCyprusDate(jc.journey.scheduledDate)} ·{" "}
                      {jc.journey.pickupTime}
                    </p>
                    <p className="font-semibold mt-0.5">
                      {jc.journey.originName} → {jc.journey.destinationName}
                    </p>
                  </div>
                  <StatusBadge status={jc.journey.status} />
                </div>
              </Card>
            </Link>
          ))}
        </div>

        <h2 className="text-lg font-bold mb-3">Authorized People</h2>
        <div className="space-y-2">
          {child.authorizedPeople.map((person, i) => (
            <Card key={i} className="py-3">
              <p className="font-semibold">
                {person.firstName} {person.lastName}
              </p>
              <p className="text-sm text-text-secondary">{person.relationship}</p>
            </Card>
          ))}
        </div>
      </div>
    </MobileShell>
  );
}
