"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useApi } from "@/hooks/use-api";
import { businessConfig } from "@/config/business";
import { formatCurrency } from "@/lib/utils";
import { User, CreditCard, Bell, LogOut } from "lucide-react";

interface ProfileData {
  user: {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
}

interface NotificationsData {
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
  }>;
}

export default function ParentProfilePage() {
  const router = useRouter();
  const { data: profile } = useApi<ProfileData>("/api/auth/me");
  const { data: notifData } = useApi<NotificationsData>("/api/notifications");

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <MobileShell role="parent">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-6">Profile</h1>

        <Card className="mb-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <User size={28} className="text-primary" />
            </div>
            <div>
              <p className="font-bold text-lg">
                {profile?.user.firstName} {profile?.user.lastName}
              </p>
              <p className="text-sm text-text-secondary">{profile?.user.email}</p>
            </div>
          </div>
        </Card>

        <h2 className="text-lg font-bold mb-3">Current Plan</h2>
        <Card className="mb-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold">{businessConfig.plans.STANDARD.name}</p>
              <p className="text-2xl font-bold text-primary mt-1">
                {formatCurrency(businessConfig.plans.STANDARD.price, true)}
                <span className="text-sm font-normal text-text-secondary"> /mo</span>
              </p>
            </div>
            <StatusBadge status="ACTIVE" />
          </div>
          <div className="mt-4 pt-4 border-t border-border space-y-2 text-sm">
            <div className="flex items-center gap-2 text-text-secondary">
              <CreditCard size={16} />
              Visa ending 4242
            </div>
            <p className="text-text-secondary">
              Next billing:{" "}
              {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString(
                "en-CY"
              )}
            </p>
            <p className="text-xs text-muted">
              Demo payment — real payment integration coming soon
            </p>
          </div>
        </Card>

        <h2 className="text-lg font-bold mb-3">Notifications</h2>
        <div className="space-y-2 mb-6">
          {notifData?.notifications.slice(0, 5).map((n) => (
            <Card key={n.id} className={!n.read ? "border-primary/30" : ""}>
              <div className="flex gap-2">
                <Bell size={16} className="text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-sm">{n.title}</p>
                  <p className="text-xs text-text-secondary">{n.message}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Button variant="secondary" className="w-full" onClick={handleLogout}>
          <LogOut size={18} className="mr-2" />
          Log out
        </Button>
      </div>
    </MobileShell>
  );
}
