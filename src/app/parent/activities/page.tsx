"use client";

import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { businessConfig } from "@/config/business";
import { formatCurrency } from "@/lib/utils";
import { Dumbbell } from "lucide-react";

const activities = [
  {
    name: "Larnaca Football Academy",
    schedule: "Mon–Fri, 14:10",
    route: "School → Football Academy",
  },
  {
    name: "Larnaca Swimming Centre",
    schedule: "Tue & Thu, 15:45",
    route: "School → Swimming Centre",
  },
  {
    name: "Larnaca Music School",
    schedule: "Wed, 16:00",
    route: "School → Music School",
  },
];

export default function ParentActivitiesPage() {
  return (
    <MobileShell role="parent">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-2">Activities</h1>
        <p className="text-text-secondary text-sm mb-6">
          Your children&apos;s activity transport arrangements
        </p>

        <div className="space-y-3">
          {activities.map((activity) => (
            <Card key={activity.name}>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Dumbbell size={20} className="text-secondary" />
                </div>
                <div>
                  <h3 className="font-semibold">{activity.name}</h3>
                  <p className="text-sm text-text-secondary">{activity.route}</p>
                  <p className="text-xs text-muted mt-1">{activity.schedule}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="mt-6 bg-primary/5 border-primary/20">
          <h3 className="font-bold text-text-primary">
            {businessConfig.plans.STANDARD.name}
          </h3>
          <p className="text-2xl font-bold text-primary mt-1">
            {formatCurrency(businessConfig.plans.STANDARD.price, true)}
            <span className="text-sm font-normal text-text-secondary"> / month</span>
          </p>
          <ul className="mt-3 space-y-1 text-sm text-text-secondary">
            <li>• Recurring transport</li>
            <li>• Vehicle GPS visibility</li>
            <li>• Pickup & drop-off verification</li>
            <li>• Journey notifications & history</li>
          </ul>
        </Card>
      </div>
    </MobileShell>
  );
}
