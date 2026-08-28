import { JourneyStatus } from "@prisma/client";

const VALID_TRANSITIONS: Record<JourneyStatus, JourneyStatus[]> = {
  SCHEDULED: ["DRIVER_ASSIGNED", "CANCELLED"],
  DRIVER_ASSIGNED: ["DRIVER_ARRIVED", "CANCELLED", "INCIDENT"],
  DRIVER_ARRIVED: ["PICKUP_PENDING", "CANCELLED", "INCIDENT"],
  PICKUP_PENDING: ["CHILD_ONBOARD", "NO_SHOW", "CANCELLED", "INCIDENT"],
  CHILD_ONBOARD: ["EN_ROUTE", "INCIDENT"],
  EN_ROUTE: ["ARRIVED_DESTINATION", "INCIDENT"],
  ARRIVED_DESTINATION: ["CHILD_HANDED_OVER", "INCIDENT"],
  CHILD_HANDED_OVER: ["RETURN_PICKUP", "COMPLETED", "INCIDENT"],
  RETURN_PICKUP: ["RETURN_EN_ROUTE", "COMPLETED", "INCIDENT"],
  RETURN_EN_ROUTE: ["ARRIVED_HOME", "INCIDENT"],
  ARRIVED_HOME: ["COMPLETED", "INCIDENT"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
  INCIDENT: ["CANCELLED", "COMPLETED"],
};

export function canTransition(
  from: JourneyStatus,
  to: JourneyStatus
): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(
  from: JourneyStatus,
  to: JourneyStatus
): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid journey transition: ${from} → ${to}`);
  }
}

export function getStatusLabel(status: JourneyStatus): string {
  const labels: Record<JourneyStatus, string> = {
    SCHEDULED: "Scheduled",
    DRIVER_ASSIGNED: "Driver Assigned",
    DRIVER_ARRIVED: "Driver Arrived",
    PICKUP_PENDING: "Pickup Pending",
    CHILD_ONBOARD: "Onboard",
    EN_ROUTE: "En Route",
    ARRIVED_DESTINATION: "Arrived",
    CHILD_HANDED_OVER: "Handed Over",
    RETURN_PICKUP: "Return Pickup",
    RETURN_EN_ROUTE: "Return En Route",
    ARRIVED_HOME: "Arrived Home",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
    NO_SHOW: "No Show",
    INCIDENT: "Incident",
  };
  return labels[status] ?? status;
}

export function isActiveJourney(status: JourneyStatus): boolean {
  return ![
    "COMPLETED",
    "CANCELLED",
    "NO_SHOW",
  ].includes(status);
}

export const ACTIVE_JOURNEY_STATUSES: JourneyStatus[] = [
  "DRIVER_ASSIGNED",
  "DRIVER_ARRIVED",
  "PICKUP_PENDING",
  "CHILD_ONBOARD",
  "EN_ROUTE",
  "ARRIVED_DESTINATION",
  "CHILD_HANDED_OVER",
  "RETURN_PICKUP",
  "RETURN_EN_ROUTE",
  "ARRIVED_HOME",
  "INCIDENT",
];
