import { cn } from "@/lib/utils";
import { JourneyStatus, JourneyChildStatus } from "@prisma/client";
import { getStatusLabel } from "@/lib/services/journey-state-machine";

type StatusType = JourneyStatus | JourneyChildStatus | string;

const statusStyles: Record<string, string> = {
  SCHEDULED: "bg-blue-50 text-blue-700",
  DRIVER_ASSIGNED: "bg-blue-50 text-blue-700",
  DRIVER_ARRIVED: "bg-teal-50 text-teal-700",
  PICKUP_PENDING: "bg-amber-50 text-amber-700",
  WAITING: "bg-amber-50 text-amber-700",
  CHILD_ONBOARD: "bg-teal-50 text-teal-700",
  ONBOARD: "bg-teal-50 text-teal-700",
  EN_ROUTE: "bg-blue-50 text-blue-700",
  ARRIVED_DESTINATION: "bg-green-50 text-green-700",
  ARRIVED: "bg-green-50 text-green-700",
  CHILD_HANDED_OVER: "bg-green-50 text-green-700",
  DROPPED_OFF: "bg-green-50 text-green-700",
  COMPLETED: "bg-green-50 text-green-700",
  CANCELLED: "bg-slate-100 text-slate-600",
  NO_SHOW: "bg-amber-50 text-amber-700",
  ABSENT: "bg-amber-50 text-amber-700",
  INCIDENT: "bg-red-50 text-red-700",
  OPEN: "bg-red-50 text-red-700",
  AVAILABLE: "bg-green-50 text-green-700",
  ON_ROUTE: "bg-blue-50 text-blue-700",
  OFFLINE: "bg-slate-100 text-slate-600",
};

function formatStatus(status: string): string {
  if (status in statusStyles || Object.keys(statusStyles).includes(status)) {
    try {
      return getStatusLabel(status as JourneyStatus);
    } catch {
      return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function StatusBadge({
  status,
  className,
  showDot,
}: {
  status: StatusType;
  className?: string;
  showDot?: boolean;
}) {
  const style = statusStyles[status] ?? "bg-slate-100 text-slate-600";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
        style,
        className
      )}
    >
      {showDot && (
        <span
          className={cn(
            "w-2 h-2 rounded-full",
            status.includes("ONBOARD") || status.includes("EN_ROUTE")
              ? "bg-secondary animate-pulse-live"
              : status.includes("COMPLETED") || status.includes("ARRIVED")
                ? "bg-success"
                : "bg-current"
          )}
        />
      )}
      {formatStatus(status)}
    </span>
  );
}
