"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { brand } from "@/config/brand";
import {
  LayoutDashboard,
  Users,
  Baby,
  Car,
  Truck,
  MapPin,
  Route,
  School,
  Dumbbell,
  Calendar,
  AlertTriangle,
  CreditCard,
  Bell,
  BarChart3,
  Settings,
  Radio,
} from "lucide-react";

const adminNav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/parents", label: "Parents", icon: Users },
  { href: "/admin/children", label: "Children", icon: Baby },
  { href: "/admin/drivers", label: "Drivers", icon: Users },
  { href: "/admin/vehicles", label: "Vehicles", icon: Truck },
  { href: "/admin/gps", label: "GPS Tracking", icon: Radio },
  { href: "/admin/routes", label: "Routes", icon: Route },
  { href: "/admin/schools", label: "Schools", icon: School },
  { href: "/admin/activities", label: "Activities", icon: Dumbbell },
  { href: "/admin/journeys", label: "Journeys", icon: Calendar },
  { href: "/admin/incidents", label: "Incidents", icon: AlertTriangle },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/simulation", label: "Simulation", icon: Car },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="w-[240px] shrink-0 bg-dark-navy text-white flex flex-col fixed h-full">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-lg font-bold">{brand.name}</h1>
          <p className="text-xs text-white/60 mt-1">Admin Dashboard</p>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {adminNav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 ml-[240px] p-8 min-h-dvh">{children}</main>
    </div>
  );
}
