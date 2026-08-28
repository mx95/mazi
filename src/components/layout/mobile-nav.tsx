"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, Route, Users, Calendar, User, AlertTriangle } from "lucide-react";

const parentNav = [
  { href: "/parent", label: "Home", icon: Home },
  { href: "/parent/journeys", label: "Journeys", icon: Route },
  { href: "/parent/children", label: "Children", icon: Users },
  { href: "/parent/activities", label: "Activities", icon: Calendar },
  { href: "/parent/profile", label: "Profile", icon: User },
];

const driverNav = [
  { href: "/driver", label: "Today", icon: Home },
  { href: "/driver/routes", label: "Routes", icon: Route },
  { href: "/driver/incidents", label: "Incidents", icon: AlertTriangle },
  { href: "/driver/profile", label: "Profile", icon: User },
];

const activityNav = [
  { href: "/activity", label: "Dashboard", icon: Home },
  { href: "/activity/today", label: "Today", icon: Calendar },
  { href: "/activity/children", label: "Children", icon: Users },
  { href: "/activity/schedule", label: "Schedule", icon: Route },
  { href: "/activity/profile", label: "Profile", icon: User },
];

export function MobileNav({ role }: { role: "parent" | "driver" | "activity" }) {
  const pathname = usePathname();
  const items =
    role === "parent" ? parentNav : role === "driver" ? driverNav : activityNav;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border safe-bottom">
      <div className="flex items-center justify-around h-[72px] max-w-lg mx-auto px-2">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== `/${role}` && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 min-w-[44px] min-h-[44px] px-2",
                active ? "text-primary" : "text-muted"
              )}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 2} />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function MobileShell({
  children,
  role,
}: {
  children: React.ReactNode;
  role: "parent" | "driver" | "activity";
}) {
  return (
    <div className="min-h-dvh bg-background pb-[80px]">
      <div className="max-w-lg mx-auto">{children}</div>
      <MobileNav role={role} />
    </div>
  );
}
