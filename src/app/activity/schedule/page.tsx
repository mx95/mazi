"use client";

import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";

export default function ActivitySchedulePage() {
  return (
    <MobileShell role="activity">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-4">Schedule</h1>
        <Card>
          <p className="font-semibold">Monday – Friday</p>
          <p className="text-sm text-text-secondary mt-1">14:10 expected arrivals</p>
          <p className="text-sm text-text-secondary">8 children per session</p>
        </Card>
      </div>
    </MobileShell>
  );
}
