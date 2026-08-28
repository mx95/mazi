import { prisma } from "@/lib/prisma";
import { NotificationChannel } from "@prisma/client";

export class NotificationService {
  static async create(params: {
    userId: string;
    title: string;
    message: string;
    channel?: NotificationChannel;
    metadata?: Record<string, unknown>;
  }) {
    return prisma.notification.create({
      data: {
        userId: params.userId,
        title: params.title,
        message: params.message,
        channel: params.channel ?? "IN_APP",
        metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      },
    });
  }

  static async notifyParentOfPickup(
    parentUserId: string,
    childName: string,
    location: string
  ) {
    return this.create({
      userId: parentUserId,
      title: "Pickup confirmed",
      message: `${childName} has been picked up from ${location}.`,
      metadata: { type: "PICKUP" },
    });
  }

  static async notifyParentEnRoute(
    parentUserId: string,
    childName: string,
    destination: string,
    vehicleId: string
  ) {
    return this.create({
      userId: parentUserId,
      title: "Vehicle en route",
      message: `Vehicle ${vehicleId} is on the way to ${destination} with ${childName}.`,
      metadata: { type: "EN_ROUTE" },
    });
  }

  static async notifyParentArrival(
    parentUserId: string,
    childName: string,
    destination: string
  ) {
    return this.create({
      userId: parentUserId,
      title: "Arrival confirmed",
      message: `${childName} has arrived at ${destination}.`,
      metadata: { type: "ARRIVAL" },
    });
  }

  static async notifyParentDropoff(
    parentUserId: string,
    childName: string,
    location: string
  ) {
    return this.create({
      userId: parentUserId,
      title: "Drop-off confirmed",
      message: `${childName} has been dropped off at ${location}.`,
      metadata: { type: "DROPOFF" },
    });
  }

  static async notifyParentAbsent(
    parentUserId: string,
    childName: string,
    reason: string
  ) {
    return this.create({
      userId: parentUserId,
      title: "Absence reported",
      message: `Driver reported that ${childName} was not present at pickup (${reason}).`,
      metadata: { type: "ABSENT" },
    });
  }

  static async notifyDriverAbsent(
    driverUserId: string,
    childName: string
  ) {
    return this.create({
      userId: driverUserId,
      title: "Child absent",
      message: `${childName} is marked absent today.`,
      metadata: { type: "ABSENT" },
    });
  }

  static async getUnreadCount(userId: string) {
    return prisma.notification.count({
      where: { userId, read: false },
    });
  }

  static async markRead(notificationId: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true },
    });
  }

  static async markAllRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }
}
