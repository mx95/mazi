"use client";

import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { LogOut, User } from "lucide-react";

export default function ActivityProfilePage() {
  const router = useRouter();
  const { data } = useApi<{ user: { firstName: string; lastName: string; email: string } }>(
    "/api/auth/me"
  );

  return (
    <MobileShell role="activity">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold mb-6">Profile</h1>
        <Card>
          <div className="flex items-center gap-3">
            <User size={28} className="text-primary" />
            <div>
              <p className="font-bold">{data?.user.firstName} {data?.user.lastName}</p>
              <p className="text-sm text-text-secondary">{data?.user.email}</p>
            </div>
          </div>
        </Card>
        <Button
          variant="secondary"
          className="w-full mt-6"
          onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST" });
            router.push("/login");
          }}
        >
          <LogOut size={18} className="mr-2" />
          Log out
        </Button>
      </div>
    </MobileShell>
  );
}
