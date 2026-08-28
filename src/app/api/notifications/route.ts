import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/api-utils";

export async function GET() {
  try {
    const session = await requireSession();
    const notifications = await prisma.notification.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return apiSuccess({ notifications });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const { action, notificationId } = await request.json();

    if (action === "mark_all_read") {
      await prisma.notification.updateMany({
        where: { userId: session.id, read: false },
        data: { read: true },
      });
    } else if (notificationId) {
      await prisma.notification.updateMany({
        where: { id: notificationId, userId: session.id },
        data: { read: true },
      });
    }

    return apiSuccess({ success: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Failed", 500);
  }
}
